// Order Service - Business logic for order management
import { prisma } from '@/lib/prisma';
import { generateOrderNumber, generateInvoiceNumber } from '@/lib/utils';
import type { Order, OrderStatus, PaymentStatus, PaginatedResponse } from '@/types';

export interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  isFlagged?: boolean;
}

export interface CreateOrderInput {
  customerId?: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  items: {
    variantId: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
  }[];
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
    postalCode?: string;
  };
  shippingCost: number;
  discount?: number;
  couponCode?: string;
  customerNote?: string;
  paymentMethod?: string;
}

export interface UpdateOrderStatusInput {
  orderId: string;
  status: OrderStatus;
  note?: string;
}

// ==================== Order CRUD ====================

export async function getOrders(
  filters: OrderFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<Order>> {
  const where: any = {
    deletedAt: null,
  };

  if (filters.status) where.status = filters.status;
  if (filters.paymentStatus) where.paymentStatus = filters.paymentStatus;
  if (filters.customerId) where.customerId = filters.customerId;
  if (filters.isFlagged !== undefined) where.isFlagged = filters.isFlagged;

  if (filters.search) {
    where.OR = [
      { orderNumber: { contains: filters.search, mode: 'insensitive' } },
      { guestPhone: { contains: filters.search, mode: 'insensitive' } },
      { guestName: { contains: filters.search, mode: 'insensitive' } },
      { customer: { phone: { contains: filters.search, mode: 'insensitive' } } },
      { customer: { name: { contains: filters.search, mode: 'insensitive' } } },
    ];
  }

  if (filters.dateFrom || filters.dateTo) {
    where.createdAt = {};
    if (filters.dateFrom) where.createdAt.gte = filters.dateFrom;
    if (filters.dateTo) where.createdAt.lte = filters.dateTo;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: true,
        items: true,
        address: true,
        payments: true,
        shipments: true,
        tags: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.order.count({ where }),
  ]);

  const transformedOrders = orders.map((order) => ({
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    tax: Number(order.tax),
    total: Number(order.total),
    paidAmount: Number(order.paidAmount),
    dueAmount: Number(order.dueAmount),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      discount: Number(item.discount),
      total: Number(item.total),
    })),
    tags: order.tags.map((t) => t.tag),
  }));

  return {
    data: transformedOrders as unknown as Order[],
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

export async function getOrderById(id: string): Promise<Order | null> {
  const order = await prisma.order.findUnique({
    where: { id, deletedAt: null },
    include: {
      customer: true,
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: { images: { take: 1 } },
              },
            },
          },
        },
      },
      address: true,
      discountSnapshot: true,
      payments: {
        include: { proof: true },
      },
      shipments: {
        include: {
          items: true,
          consignment: {
            include: { trackingEvents: true },
          },
        },
      },
      refunds: true,
      statusHistory: {
        orderBy: { createdAt: 'desc' },
      },
      tags: true,
    },
  });

  if (!order) return null;

  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    tax: Number(order.tax),
    total: Number(order.total),
    paidAmount: Number(order.paidAmount),
    dueAmount: Number(order.dueAmount),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      discount: Number(item.discount),
      total: Number(item.total),
    })),
    tags: order.tags.map((t) => t.tag),
  } as unknown as Order;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      customer: true,
      items: true,
      address: true,
      shipments: {
        include: {
          consignment: {
            include: { trackingEvents: true },
          },
        },
      },
      statusHistory: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!order) return null;

  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    tax: Number(order.tax),
    total: Number(order.total),
    paidAmount: Number(order.paidAmount),
    dueAmount: Number(order.dueAmount),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      discount: Number(item.discount),
      total: Number(item.total),
    })),
    tags: [],
  } as unknown as Order;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const orderNumber = generateOrderNumber();
  
  // Calculate totals
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const discount = input.discount || 0;
  const total = subtotal + input.shippingCost - discount;

  // Calculate risk score
  const riskScore = await calculateRiskScore({
    phone: input.guestPhone || '',
    address: input.shippingAddress.address,
    customerId: input.customerId,
  });

  const order = await prisma.order.create({
    data: {
      orderNumber,
      customerId: input.customerId,
      guestName: input.guestName,
      guestPhone: input.guestPhone,
      guestEmail: input.guestEmail,
      status: 'PENDING',
      paymentStatus: 'UNPAID',
      subtotal,
      shippingCost: input.shippingCost,
      discount,
      total,
      dueAmount: total,
      shippingZone: input.shippingAddress.zone,
      customerNote: input.customerNote,
      riskScore,
      isFlagged: riskScore >= 70,
      items: {
        create: input.items.map((item) => ({
          variantId: item.variantId,
          productName: '', // Will be populated
          variantName: '',
          sku: '',
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          costPrice: item.costPrice,
          total: item.unitPrice * item.quantity,
        })),
      },
      address: {
        create: input.shippingAddress,
      },
      statusHistory: {
        create: {
          status: 'PENDING',
          note: 'Order created',
        },
      },
    },
    include: {
      customer: true,
      items: true,
      address: true,
    },
  });

  // Update customer order count if registered
  if (input.customerId) {
    await prisma.customer.update({
      where: { id: input.customerId },
      data: {
        orderCount: { increment: 1 },
      },
    });
  }

  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    tax: Number(order.tax),
    total: Number(order.total),
    paidAmount: Number(order.paidAmount),
    dueAmount: Number(order.dueAmount),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      discount: Number(item.discount),
      total: Number(item.total),
    })),
    tags: [],
    shipments: [],
    payments: [],
  } as unknown as Order;
}

export async function updateOrderStatus(input: UpdateOrderStatusInput): Promise<Order> {
  const statusDates: Record<string, string> = {
    CONFIRMED: 'confirmedAt',
    SHIPPED: 'shippedAt',
    DELIVERED: 'deliveredAt',
    CANCELLED: 'cancelledAt',
  };

  const updateData: any = {
    status: input.status,
    statusHistory: {
      create: {
        status: input.status,
        note: input.note,
      },
    },
  };

  if (statusDates[input.status]) {
    updateData[statusDates[input.status]] = new Date();
  }

  // If delivered, update customer stats
  if (input.status === 'DELIVERED') {
    const order = await prisma.order.findUnique({
      where: { id: input.orderId },
    });
    
    if (order?.customerId) {
      await prisma.customer.update({
        where: { id: order.customerId },
        data: {
          totalSpent: { increment: Number(order.total) },
        },
      });
    }
  }

  const order = await prisma.order.update({
    where: { id: input.orderId },
    data: updateData,
    include: {
      customer: true,
      items: true,
      address: true,
    },
  });

  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    tax: Number(order.tax),
    total: Number(order.total),
    paidAmount: Number(order.paidAmount),
    dueAmount: Number(order.dueAmount),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      costPrice: Number(item.costPrice),
      discount: Number(item.discount),
      total: Number(item.total),
    })),
    tags: [],
    shipments: [],
    payments: [],
  } as unknown as Order;
}

// ==================== Order Stats ====================

export async function getOrderStats(dateFrom?: Date, dateTo?: Date) {
  const where: any = { deletedAt: null };
  
  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = dateFrom;
    if (dateTo) where.createdAt.lte = dateTo;
  }

  const [
    totalOrders,
    ordersByStatus,
    totalSales,
    avgOrderValue,
  ] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.groupBy({
      by: ['status'],
      where,
      _count: true,
    }),
    prisma.order.aggregate({
      where: { ...where, status: 'DELIVERED' },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where,
      _avg: { total: true },
    }),
  ]);

  const statusCounts = Object.fromEntries(
    ordersByStatus.map((s) => [s.status, s._count])
  );

  return {
    totalOrders,
    statusCounts,
    totalSales: Number(totalSales._sum.total || 0),
    avgOrderValue: Number(avgOrderValue._avg.total || 0),
  };
}

// ==================== Risk Calculation ====================

async function calculateRiskScore(data: {
  phone: string;
  address: string;
  customerId?: string;
}): Promise<number> {
  let score = 0;

  // Check blacklist
  const blacklisted = await prisma.customerBlacklist.findFirst({
    where: {
      OR: [
        { type: 'PHONE', value: data.phone },
        { type: 'ADDRESS', value: { contains: data.address, mode: 'insensitive' } },
      ],
    },
  });

  if (blacklisted) {
    score += 100;
    return score;
  }

  // Check previous RTO
  if (data.phone) {
    const rtoCount = await prisma.order.count({
      where: {
        OR: [
          { guestPhone: data.phone },
          { customer: { phone: data.phone } },
        ],
        status: 'RTO',
      },
    });

    if (rtoCount > 0) score += 30 * Math.min(rtoCount, 3);
  }

  // New customer without previous orders
  if (!data.customerId) {
    const existingOrders = await prisma.order.count({
      where: { guestPhone: data.phone, status: 'DELIVERED' },
    });
    
    if (existingOrders === 0) score += 10;
  }

  return Math.min(score, 100);
}
