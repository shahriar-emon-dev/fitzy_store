// Auth Service - Supabase Implementation
// Business logic for authentication using Supabase
import { createRouteHandlerClient } from '@/lib/supabase/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import bcrypt from 'bcryptjs';

// Use untyped client for complex queries to avoid TypeScript inference issues
const db = supabaseAdmin as any;

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  roles: string[];
  permissions: string[];
}

export interface CustomerUser {
  id: string;
  authId: string;
  name: string;
  phone: string;
  email?: string;
}

// ==================== Admin Authentication ====================

export async function loginAdmin(
  emailOrPhone: string,
  password: string
): Promise<AuthUser | null> {
  // Find user by email or phone
  const { data: user, error } = await db
    .from('users')
    .select(`
      *,
      roles:user_roles(
        role:roles(
          name,
          permissions:role_permissions(
            permission:permissions(module, action)
          )
        )
      )
    `)
    .or(`email.eq.${emailOrPhone},phone.eq.${emailOrPhone}`)
    .eq('status', 'ACTIVE')
    .is('deleted_at', null)
    .single();

  if (error || !user) return null;

  // Cast user to expected type with password field
  const userData = user as any;

  // Verify password
  if (!userData.password) return null;
  const isValid = await bcrypt.compare(password, userData.password);
  if (!isValid) return null;

  // Collect roles and permissions
  const roles: string[] = [];
  const permissions = new Set<string>();

  (userData.roles as any[])?.forEach((ur: any) => {
    if (ur.role) {
      roles.push(ur.role.name);
      (ur.role.permissions as any[])?.forEach((rp: any) => {
        if (rp.permission) {
          permissions.add(`${rp.permission.module}.${rp.permission.action}`);
        }
      });
    }
  });

  return {
    id: userData.id,
    email: userData.email,
    name: userData.name,
    phone: userData.phone || undefined,
    avatar: userData.avatar_url || undefined,
    roles,
    permissions: Array.from(permissions),
  };
}

export async function createAdminUser(data: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  roleIds: string[];
}): Promise<AuthUser> {
  const hashedPassword = await bcrypt.hash(data.password, 12);

  // Create user
  const { data: user, error: userError } = await db
    .from('users')
    .insert({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      status: 'ACTIVE',
      is_admin: true,
    })
    .select()
    .single();

  if (userError) throw userError;
  const userData = user as any;

  // Assign roles
  if (data.roleIds.length > 0) {
    const roleAssignments = data.roleIds.map(roleId => ({
      user_id: userData.id,
      role_id: roleId,
    }));

    await db.from('user_roles').insert(roleAssignments);
  }

  // Return user with roles
  return loginAdmin(data.email, data.password) as Promise<AuthUser>;
}

export async function updateAdminPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  // Get current user
  const { data: user } = await db
    .from('users')
    .select('password')
    .eq('id', userId)
    .single();

  if (!user) return false;

  // Verify current password
  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) return false;

  // Update password
  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await db
    .from('users')
    .update({ password: hashedPassword })
    .eq('id', userId);

  return true;
}

// ==================== Customer Authentication (Supabase Auth) ====================

export async function registerCustomer(
  name: string,
  phone: string,
  password: string,
  email?: string
): Promise<CustomerUser> {
  const supabase = await createRouteHandlerClient();

  // Create auth user with phone or email
  const credentials = email
    ? { email, password }
    : { phone, password };

  const { data: authData, error: authError } = await supabase.auth.signUp(credentials);

  if (authError) throw authError;
  if (!authData.user) throw new Error('Failed to create auth user');

  // Create customer record
  const { data: customer, error: customerError } = await db
    .from('customers')
    .insert({
      auth_user_id: authData.user.id,
      name,
      phone,
      email,
      status: 'ACTIVE',
      risk_level: 'LOW',
    })
    .select()
    .single();

  if (customerError) throw customerError;

  return {
    id: customer.id,
    authId: authData.user.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email || undefined,
  };
}

export async function loginCustomer(
  emailOrPhone: string,
  password: string
): Promise<{ session: any; customer: CustomerUser } | null> {
  const supabase = await createRouteHandlerClient();

  // Try email login first
  const isEmail = emailOrPhone.includes('@');
  const credentials = isEmail
    ? { email: emailOrPhone, password }
    : { phone: emailOrPhone, password };

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword(credentials);

  if (authError || !authData.user) return null;

  // Get customer record
  const { data: customer } = await db
    .from('customers')
    .select('*')
    .eq('auth_user_id', authData.user.id)
    .single();

  if (!customer) return null;

  return {
    session: authData.session,
    customer: {
      id: customer.id,
      authId: authData.user.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email || undefined,
    },
  };
}

export async function logoutCustomer(): Promise<void> {
  const supabase = await createRouteHandlerClient();
  await supabase.auth.signOut();
}

export async function getCurrentCustomer(): Promise<CustomerUser | null> {
  const supabase = await createRouteHandlerClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: customer } = await db
    .from('customers')
    .select('*')
    .eq('auth_user_id', user.id)
    .single();

  if (!customer) return null;

  return {
    id: customer.id,
    authId: user.id,
    name: customer.name,
    phone: customer.phone,
    email: customer.email || undefined,
  };
}

export async function updateCustomerProfile(
  customerId: string,
  data: { name?: string; email?: string }
): Promise<CustomerUser> {
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;

  const { data: customer, error } = await db
    .from('customers')
    .update(updateData)
    .eq('id', customerId)
    .select()
    .single();

  if (error) throw error;

  return {
    id: customer.id,
    authId: customer.auth_user_id!,
    name: customer.name,
    phone: customer.phone,
    email: customer.email || undefined,
  };
}

// ==================== Password Reset ====================

export async function requestPasswordReset(email: string): Promise<void> {
  const supabase = await createRouteHandlerClient();
  
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/account/reset-password`,
  });

  if (error) throw error;
}

export async function resetPassword(newPassword: string): Promise<void> {
  const supabase = await createRouteHandlerClient();
  
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) throw error;
}

// ==================== Session Management ====================

export async function createAdminSession(
  userId: string,
  userAgent?: string,
  ip?: string
): Promise<string> {
  const token = crypto.randomUUID();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

  await db
    .from('sessions')
    .insert({
      user_id: userId,
      token,
      user_agent: userAgent,
      ip,
      expires_at: expiresAt.toISOString(),
    });

  return token;
}

export async function validateAdminSession(token: string): Promise<AuthUser | null> {
  const { data: session } = await db
    .from('sessions')
    .select('*, user:users(*)')
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .single();

  if (!session?.user) return null;

  // Get full user with roles
  return loginAdmin(session.user.email, '') as Promise<AuthUser>;
}

export async function invalidateAdminSession(token: string): Promise<void> {
  await db
    .from('sessions')
    .delete()
    .eq('token', token);
}

// ==================== Audit Logging ====================

export async function createAuditLog(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  before?: any,
  after?: any,
  ip?: string,
  userAgent?: string
): Promise<void> {
  await db
    .from('audit_logs')
    .insert({
      user_id: userId,
      action,
      entity,
      entity_id: entityId,
      before: before ? JSON.stringify(before) : null,
      after: after ? JSON.stringify(after) : null,
      ip,
      user_agent: userAgent,
    });
}
