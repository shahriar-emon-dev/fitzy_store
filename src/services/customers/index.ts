// Customer Service - Business logic for customer management
import { prisma } from '@/lib/prisma';
import type { Customer, CustomerStatus, PaginatedResponse } from '@/types';

export interface CustomerFilters {
  status?: CustomerStatus;
  riskLevel?: string;
  search?: string;
  tag?: string;
}

export interface CreateCustomerInput {
  name: string;
  phone: string;
  email?: string;
  password?: string;
  address?: {
    label?: string;
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
    postalCode?: string;
    isDefault?: boolean;
  };
}

// ==================== Customer CRUD ====================

export async function getCustomers(
  filters: CustomerFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<Customer>> {
  const where: any = {
    deletedAt: null,
  };

  if (filters.status) where.status = filters.status;
  if (filters.riskLevel) where.riskLevel = filters.riskLevel;
  
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { phone: { contains: filters.search, mode: 'insensitive' } },
      { email: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.tag) {
    where.tags = {
      some: { tag: filters.tag },
    };
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      include: {
        addresses: true,
        tags: true,
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.customer.count({ where }),
  ]);

  const transformedCustomers = customers.map((customer) => ({
    ...customer,
    totalSpent: Number(customer.totalSpent),
    tags: customer.tags.map((t) => t.tag),
    orderCount: customer._count.orders,
  }));

  return {
    data: transformedCustomers as Customer[],
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const customer = await prisma.customer.findUnique({
    where: { id, deletedAt: null },
    include: {
      addresses: true,
      tags: true,
      notes: {
        orderBy: { createdAt: 'desc' },
      },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          items: true,
        },
      },
      loyaltyAccount: {
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      },
      storeCreditWallet: {
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      },
    },
  });

  if (!customer) return null;

  return {
    ...customer,
    totalSpent: Number(customer.totalSpent),
    tags: customer.tags.map((t) => t.tag),
  } as unknown as Customer;
}

export async function getCustomerByPhone(phone: string): Promise<Customer | null> {
  const customer = await prisma.customer.findUnique({
    where: { phone },
    include: {
      addresses: true,
      tags: true,
    },
  });

  if (!customer) return null;

  return {
    ...customer,
    totalSpent: Number(customer.totalSpent),
    tags: customer.tags.map((t) => t.tag),
  } as Customer;
}

export async function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  const customer = await prisma.customer.create({
    data: {
      name: input.name,
      phone: input.phone,
      email: input.email,
      status: 'ACTIVE',
      riskLevel: 'LOW',
      addresses: input.address ? {
        create: {
          ...input.address,
          isDefault: true,
        },
      } : undefined,
      // Create loyalty account
      loyaltyAccount: {
        create: {},
      },
      // Create store credit wallet
      storeCreditWallet: {
        create: {},
      },
    },
    include: {
      addresses: true,
      tags: true,
    },
  });

  return {
    ...customer,
    totalSpent: Number(customer.totalSpent),
    tags: customer.tags.map((t) => t.tag),
  } as Customer;
}

export async function updateCustomer(
  id: string,
  data: Partial<Omit<CreateCustomerInput, 'password'>>
): Promise<Customer> {
  const customer = await prisma.customer.update({
    where: { id },
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
    },
    include: {
      addresses: true,
      tags: true,
    },
  });

  return {
    ...customer,
    totalSpent: Number(customer.totalSpent),
    tags: customer.tags.map((t) => t.tag),
  } as Customer;
}

export async function updateCustomerStatus(
  id: string,
  status: CustomerStatus
): Promise<void> {
  await prisma.customer.update({
    where: { id },
    data: { status },
  });
}

export async function updateCustomerRiskLevel(
  id: string,
  riskLevel: string
): Promise<void> {
  await prisma.customer.update({
    where: { id },
    data: { riskLevel: riskLevel as any },
  });
}

// ==================== Customer Tags ====================

export async function addCustomerTag(customerId: string, tag: string): Promise<void> {
  await prisma.customerTag.upsert({
    where: {
      customerId_tag: { customerId, tag },
    },
    create: { customerId, tag },
    update: {},
  });
}

export async function removeCustomerTag(customerId: string, tag: string): Promise<void> {
  await prisma.customerTag.delete({
    where: {
      customerId_tag: { customerId, tag },
    },
  });
}

// ==================== Customer Notes ====================

export async function addCustomerNote(
  customerId: string,
  note: string,
  createdBy?: string
): Promise<void> {
  await prisma.customerNote.create({
    data: {
      customerId,
      note,
      createdBy,
    },
  });
}

// ==================== Customer Addresses ====================

export async function addCustomerAddress(
  customerId: string,
  address: {
    label?: string;
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
    postalCode?: string;
    isDefault?: boolean;
  }
): Promise<void> {
  // If setting as default, unset other defaults first
  if (address?.isDefault) {
    await prisma.customerAddress.updateMany({
      where: { customerId },
      data: { isDefault: false },
    });
  }

  await prisma.customerAddress.create({
    data: {
      customerId,
      label: address.label,
      name: address.name,
      phone: address.phone,
      address: address.address,
      area: address.area,
      city: address.city,
      zone: address.zone,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
    },
  });
}

export async function updateCustomerAddress(
  addressId: string,
  data: {
    label?: string;
    name?: string;
    phone?: string;
    address?: string;
    area?: string;
    city?: string;
    zone?: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
    postalCode?: string;
    isDefault?: boolean;
  }
): Promise<void> {
  await prisma.customerAddress.update({
    where: { id: addressId },
    data,
  });
}

export async function deleteCustomerAddress(addressId: string): Promise<void> {
  await prisma.customerAddress.delete({
    where: { id: addressId },
  });
}

// ==================== Customer Stats ====================

export async function getCustomerStats() {
  const [
    totalCustomers,
    activeCustomers,
    blockedCustomers,
    highRiskCustomers,
    recentCustomers,
  ] = await Promise.all([
    prisma.customer.count({ where: { deletedAt: null } }),
    prisma.customer.count({ where: { status: 'ACTIVE', deletedAt: null } }),
    prisma.customer.count({ where: { status: 'BLOCKED', deletedAt: null } }),
    prisma.customer.count({ where: { riskLevel: 'HIGH', deletedAt: null } }),
    prisma.customer.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        deletedAt: null,
      },
    }),
  ]);

  return {
    totalCustomers,
    activeCustomers,
    blockedCustomers,
    highRiskCustomers,
    recentCustomers,
  };
}

export async function getTopCustomers(limit = 10) {
  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
    orderBy: { totalSpent: 'desc' },
    take: limit,
    include: {
      tags: true,
      _count: { select: { orders: true } },
    },
  });

  return customers.map((c) => ({
    ...c,
    totalSpent: Number(c.totalSpent),
    tags: c.tags.map((t) => t.tag),
    orderCount: c._count.orders,
  }));
}
