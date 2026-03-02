// Auth Service - Business logic for authentication
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export interface LoginInput {
  emailOrPhone: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  phone: string;
  email?: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  roles: string[];
  permissions: string[];
}

// ==================== Admin Auth ====================

export async function loginAdmin(input: LoginInput): Promise<AuthUser | null> {
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: input.emailOrPhone },
        { phone: input.emailOrPhone },
      ],
      status: 'ACTIVE',
      deletedAt: null,
    },
    include: {
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!user) return null;

  const isValid = await bcrypt.compare(input.password, user.password);
  if (!isValid) return null;

  // Collect all permissions
  const permissions = new Set<string>();
  const roleNames: string[] = [];

  user.roles.forEach((ur) => {
    roleNames.push(ur.role.name);
    ur.role.permissions.forEach((rp) => {
      permissions.add(`${rp.permission.module}.${rp.permission.action}`);
    });
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || undefined,
    avatar: user.avatar || undefined,
    roles: roleNames,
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

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      status: 'ACTIVE',
      roles: {
        create: data.roleIds.map((roleId) => ({
          roleId,
        })),
      },
    },
    include: {
      roles: {
        include: {
          role: true,
        },
      },
    },
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || undefined,
    avatar: user.avatar || undefined,
    roles: user.roles.map((ur) => ur.role.name),
    permissions: [],
  };
}

// ==================== Customer Auth ====================

export async function registerCustomer(input: RegisterInput): Promise<{ id: string; name: string; phone: string }> {
  // Check if phone already exists
  const existing = await prisma.customer.findUnique({
    where: { phone: input.phone },
  });

  if (existing) {
    throw new Error('Phone number already registered');
  }

  const customer = await prisma.customer.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      status: 'ACTIVE',
      riskLevel: 'LOW',
      loyaltyAccount: { create: {} },
      storeCreditWallet: { create: {} },
    },
  });

  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
  };
}

export async function loginCustomer(phone: string): Promise<{ id: string; name: string; phone: string } | null> {
  const customer = await prisma.customer.findUnique({
    where: { phone, status: 'ACTIVE', deletedAt: null },
  });

  if (!customer) return null;

  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
  };
}

export async function getCustomerForAuth(phone: string) {
  return prisma.customer.findUnique({
    where: { phone, status: 'ACTIVE', deletedAt: null },
    include: {
      addresses: true,
    },
  });
}

// ==================== Roles & Permissions ====================

export async function getRoles() {
  return prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
      _count: {
        select: { users: true },
      },
    },
  });
}

export async function getPermissions() {
  return prisma.permission.findMany({
    orderBy: [{ module: 'asc' }, { action: 'asc' }],
  });
}

export async function createRole(data: {
  name: string;
  description?: string;
  permissionIds: string[];
}) {
  return prisma.role.create({
    data: {
      name: data.name,
      description: data.description,
      permissions: {
        create: data.permissionIds.map((permissionId) => ({
          permissionId,
        })),
      },
    },
  });
}

export async function updateRole(
  roleId: string,
  data: {
    name?: string;
    description?: string;
    permissionIds?: string[];
  }
) {
  if (data.permissionIds) {
    // Delete existing permissions
    await prisma.rolePermission.deleteMany({
      where: { roleId },
    });

    // Add new permissions
    await prisma.rolePermission.createMany({
      data: data.permissionIds.map((permissionId) => ({
        roleId,
        permissionId,
      })),
    });
  }

  return prisma.role.update({
    where: { id: roleId },
    data: {
      name: data.name,
      description: data.description,
    },
  });
}

// ==================== Permission Check ====================

export function hasPermission(userPermissions: string[], required: string): boolean {
  return userPermissions.includes(required) || userPermissions.includes('admin.all');
}

export function hasAnyPermission(userPermissions: string[], required: string[]): boolean {
  return required.some((p) => hasPermission(userPermissions, p));
}
