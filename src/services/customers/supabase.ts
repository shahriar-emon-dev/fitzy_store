// Customer Service - Supabase Implementation
// Business logic for customer management using Supabase
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse, type PaginatedResponse } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type Customer = Database['public']['Tables']['customers']['Row'];
type CustomerAddress = Database['public']['Tables']['customer_addresses']['Row'];

export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';

export interface CustomerFilters {
  status?: CustomerStatus;
  riskLevel?: RiskLevel;
  search?: string;
  hasOrders?: boolean;
  tags?: string[];
}

export interface CustomerWithRelations extends Omit<Customer, 'tags' | 'notes'> {
  addresses?: CustomerAddress[];
  tags?: Database['public']['Tables']['customer_tags']['Row'][] | string[] | null;
  notes?: Database['public']['Tables']['customer_notes']['Row'][] | string | null;
  orders_count?: number;
  recent_orders?: any[];
}

// ==================== Customer CRUD ====================

export async function getCustomers(
  filters: CustomerFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<CustomerWithRelations>> {
  const { from, to } = buildPaginationRange(page, perPage);

  let query = supabaseAdmin
    .from('customers')
    .select(`
      *,
      addresses:customer_addresses(*),
      tags:customer_tags(*),
      notes:customer_notes(*)
    `, { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  // Apply filters
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.riskLevel) {
    query = query.eq('risk_level', filters.riskLevel);
  }
  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

export async function getCustomerById(id: string): Promise<CustomerWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .select(`
      *,
      addresses:customer_addresses(*),
      tags:customer_tags(*),
      notes:customer_notes(*)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getCustomerByPhone(phone: string): Promise<CustomerWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .select(`
      *,
      addresses:customer_addresses(*),
      tags:customer_tags(*),
      notes:customer_notes(*)
    `)
    .eq('phone', phone)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getCustomerByAuthId(authUserId: string): Promise<CustomerWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .select(`
      *,
      addresses:customer_addresses(*),
      tags:customer_tags(*),
      notes:customer_notes(*)
    `)
    .eq('auth_user_id', authUserId)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function createCustomer(input: {
  name: string;
  phone: string;
  email?: string;
  address?: string;
  tags?: string[];
  authUserId?: string;
}): Promise<Customer> {
  const { data, error } = await supabaseAdmin
    .from('customers')
    .insert({
      name: input.name,
      phone: input.phone,
      email: input.email,
      address: input.address,
      tags: input.tags,
      auth_user_id: input.authUserId,
      status: 'ACTIVE',
      risk_level: 'LOW',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCustomer(
  id: string,
  input: Partial<{
    name: string;
    phone: string;
    email: string;
    status: CustomerStatus;
    riskLevel: RiskLevel;
  }>
): Promise<Customer> {
  const updateData: any = {};
  if (input.name) updateData.name = input.name;
  if (input.phone) updateData.phone = input.phone;
  if (input.email !== undefined) updateData.email = input.email;
  if (input.status) updateData.status = input.status;
  if (input.riskLevel) updateData.risk_level = input.riskLevel;

  const { data, error } = await supabaseAdmin
    .from('customers')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCustomer(id: string): Promise<void> {
  // Soft delete the customer
  const { error } = await supabaseAdmin
    .from('customers')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

// ==================== Customer Addresses ====================

export async function getCustomerAddresses(customerId: string): Promise<CustomerAddress[]> {
  const { data, error } = await supabaseAdmin
    .from('customer_addresses')
    .select('*')
    .eq('customer_id', customerId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createCustomerAddress(input: {
  customerId: string;
  label?: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
  postalCode?: string;
  isDefault?: boolean;
}): Promise<CustomerAddress> {
  // If setting as default, unset other defaults first
  if (input.isDefault) {
    await supabaseAdmin
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', input.customerId);
  }

  const { data, error } = await supabaseAdmin
    .from('customer_addresses')
    .insert({
      customer_id: input.customerId,
      label: input.label,
      name: input.name,
      phone: input.phone,
      address: input.address,
      area: input.area,
      city: input.city,
      zone: input.zone,
      postal_code: input.postalCode,
      is_default: input.isDefault || false,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCustomerAddress(
  id: string,
  input: Partial<{
    label: string;
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
    postalCode: string;
    isDefault: boolean;
  }>
): Promise<CustomerAddress> {
  // Get current address to find customer_id
  const { data: current } = await supabaseAdmin
    .from('customer_addresses')
    .select('customer_id')
    .eq('id', id)
    .single();

  // If setting as default, unset other defaults first
  if (input.isDefault && current) {
    await supabaseAdmin
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', current.customer_id)
      .neq('id', id);
  }

  const updateData: any = {};
  if (input.label !== undefined) updateData.label = input.label;
  if (input.name) updateData.name = input.name;
  if (input.phone) updateData.phone = input.phone;
  if (input.address) updateData.address = input.address;
  if (input.area) updateData.area = input.area;
  if (input.city) updateData.city = input.city;
  if (input.zone) updateData.zone = input.zone;
  if (input.postalCode !== undefined) updateData.postal_code = input.postalCode;
  if (input.isDefault !== undefined) updateData.is_default = input.isDefault;

  const { data, error } = await supabaseAdmin
    .from('customer_addresses')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCustomerAddress(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_addresses')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// ==================== Customer Tags ====================

export async function addCustomerTag(customerId: string, tag: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_tags')
    .upsert({
      customer_id: customerId,
      tag: tag.toUpperCase(),
    }, {
      onConflict: 'customer_id,tag',
    });

  if (error) throw error;
}

export async function removeCustomerTag(customerId: string, tag: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_tags')
    .delete()
    .eq('customer_id', customerId)
    .eq('tag', tag.toUpperCase());

  if (error) throw error;
}

// ==================== Customer Notes ====================

export async function addCustomerNote(
  customerId: string,
  note: string,
  createdBy?: string
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_notes')
    .insert({
      customer_id: customerId,
      note,
      created_by: createdBy,
    });

  if (error) throw error;
}

// ==================== Customer Blacklist Functions ====================

export async function blacklistCustomer(
  customerId: string,
  reason: string,
  createdBy?: string
): Promise<void> {
  // Get customer details
  const { data: customer } = await supabaseAdmin
    .from('customers')
    .select('phone, email')
    .eq('id', customerId)
    .single();

  if (!customer) throw new Error('Customer not found');

  // Update customer risk level
  await supabaseAdmin
    .from('customers')
    .update({ 
      risk_level: 'BLACKLISTED',
      status: 'BLOCKED'
    })
    .eq('id', customerId);

  // Add to blacklist
  if (customer.phone) {
    await addToBlacklist('PHONE', customer.phone, reason, createdBy);
  }
}

export async function unblacklistCustomer(customerId: string): Promise<void> {
  // Get customer details
  const { data: customer } = await supabaseAdmin
    .from('customers')
    .select('phone')
    .eq('id', customerId)
    .single();

  if (!customer) throw new Error('Customer not found');

  // Update customer risk level
  await supabaseAdmin
    .from('customers')
    .update({ 
      risk_level: 'LOW',
      status: 'ACTIVE'
    })
    .eq('id', customerId);

  // Remove from blacklist by phone
  if (customer.phone) {
    await supabaseAdmin
      .from('customer_blacklist')
      .delete()
      .eq('type', 'PHONE')
      .eq('value', customer.phone);
  }
}

// ==================== Blacklist ====================

export async function addToBlacklist(
  type: 'PHONE' | 'ADDRESS' | 'DEVICE' | 'IP',
  value: string,
  reason?: string,
  createdBy?: string
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_blacklist')
    .upsert({
      type,
      value,
      reason,
      created_by: createdBy,
    }, {
      onConflict: 'type,value',
    });

  if (error) throw error;
}

export async function removeFromBlacklist(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('customer_blacklist')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function isBlacklisted(type: 'PHONE' | 'ADDRESS' | 'DEVICE' | 'IP', value: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from('customer_blacklist')
    .select('id')
    .eq('type', type)
    .eq('value', value)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return !!data;
}

export async function getBlacklist(
  page = 1,
  perPage = 20
) {
  const { from, to } = buildPaginationRange(page, perPage);

  const { data, error, count } = await supabaseAdmin
    .from('customer_blacklist')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

// ==================== Customer Statistics ====================

export async function getCustomerStats() {
  const { data: customers, error } = await supabaseAdmin
    .from('customers')
    .select('status, risk_level, order_count, total_spent')
    .is('deleted_at', null);

  if (error) throw error;

  const stats = {
    total: customers?.length || 0,
    byStatus: {} as Record<string, number>,
    byRiskLevel: {} as Record<string, number>,
    withOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  };

  customers?.forEach((c: { status: string; risk_level: string; order_count: number; total_spent: number }) => {
    stats.byStatus[c.status] = (stats.byStatus[c.status] || 0) + 1;
    stats.byRiskLevel[c.risk_level] = (stats.byRiskLevel[c.risk_level] || 0) + 1;
    if (c.order_count > 0) stats.withOrders++;
    stats.totalRevenue += Number(c.total_spent);
  });

  stats.avgOrderValue = stats.withOrders > 0 ? stats.totalRevenue / stats.withOrders : 0;

  return stats;
}
