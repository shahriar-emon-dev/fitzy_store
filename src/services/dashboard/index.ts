// Dashboard Service - Business logic for dashboard metrics
import { prisma } from '@/lib/prisma';
import type { DashboardKPIs } from '@/types';

export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  const now = new Date();
  const todayStart = new Date(now.setHours(0, 0, 0, 0));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    todayOrders,
    monthOrders,
    ordersByStatus,
    todaySales,
    monthSales,
    codStats,
    lowStockCount,
    highRiskCount,
  ] = await Promise.all([
    // Today's orders
    prisma.order.count({
      where: {
        createdAt: { gte: todayStart },
        deletedAt: null,
      },
    }),
    // This month's orders
    prisma.order.count({
      where: {
        createdAt: { gte: monthStart },
        deletedAt: null,
      },
    }),
    // Orders by status
    prisma.order.groupBy({
      by: ['status'],
      where: { deletedAt: null },
      _count: true,
    }),
    // Today's sales
    prisma.order.aggregate({
      where: {
        createdAt: { gte: todayStart },
        status: { in: ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'] },
        deletedAt: null,
      },
      _sum: { total: true },
    }),
    // Month's sales
    prisma.order.aggregate({
      where: {
        createdAt: { gte: monthStart },
        status: { in: ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'] },
        deletedAt: null,
      },
      _sum: { total: true },
    }),
    // COD stats (from delivered orders)
    prisma.order.aggregate({
      where: {
        status: 'DELIVERED',
        deletedAt: null,
      },
      _sum: { total: true, paidAmount: true },
    }),
    // Low stock products
    prisma.stockItem.count({
      where: {
        quantity: { lte: 10 }, // Using direct value instead of reference
      },
    }),
    // High risk orders
    prisma.order.count({
      where: {
        isFlagged: true,
        status: 'PENDING',
        deletedAt: null,
      },
    }),
  ]);

  // Transform status counts
  const statusCounts: Record<string, number> = {};
  ordersByStatus.forEach((s) => {
    statusCounts[s.status] = s._count;
  });

  // Calculate net profit (simplified - actual would include costs)
  const monthOrdersForProfit = await prisma.order.findMany({
    where: {
      createdAt: { gte: monthStart },
      status: 'DELIVERED',
      deletedAt: null,
    },
    include: { items: true },
  });

  let netProfit = 0;
  monthOrdersForProfit.forEach((order) => {
    const revenue = Number(order.total);
    const cost = order.items.reduce(
      (sum, item) => sum + Number(item.costPrice) * item.quantity,
      0
    );
    netProfit += revenue - cost - Number(order.shippingCost);
  });

  const codDue = Number(codStats._sum.total || 0) - Number(codStats._sum.paidAmount || 0);

  return {
    todaySales: Number(todaySales._sum.total || 0),
    todayOrders,
    monthSales: Number(monthSales._sum.total || 0),
    monthOrders,
    pendingOrders: statusCounts['PENDING'] || 0,
    confirmedOrders: statusCounts['CONFIRMED'] || 0,
    shippedOrders: statusCounts['SHIPPED'] || 0,
    deliveredOrders: statusCounts['DELIVERED'] || 0,
    rtoOrders: statusCounts['RTO'] || 0,
    codDue,
    codCollected: Number(codStats._sum.paidAmount || 0),
    netProfit,
    lowStockProducts: lowStockCount,
    highRiskOrders: highRiskCount,
  };
}

export async function getSalesChart(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: startDate },
      status: { in: ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'] },
      deletedAt: null,
    },
    select: {
      createdAt: true,
      total: true,
    },
  });

  // Group by date
  const salesByDate: Record<string, number> = {};
  orders.forEach((order) => {
    const date = order.createdAt.toISOString().split('T')[0];
    salesByDate[date] = (salesByDate[date] || 0) + Number(order.total);
  });

  // Fill in missing dates
  const data = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    data.push({
      date: dateStr,
      label: date.toLocaleDateString('en-BD', { month: 'short', day: 'numeric' }),
      value: salesByDate[dateStr] || 0,
    });
  }

  return data;
}

export async function getOrdersChart(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const orders = await prisma.order.groupBy({
    by: ['status'],
    where: {
      createdAt: { gte: startDate },
      deletedAt: null,
    },
    _count: true,
  });

  return orders.map((o) => ({
    label: o.status,
    value: o._count,
  }));
}

export async function getTopProducts(limit = 10, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const topProducts = await prisma.orderItem.groupBy({
    by: ['variantId'],
    where: {
      order: {
        createdAt: { gte: startDate },
        status: { in: ['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'] },
        deletedAt: null,
      },
    },
    _sum: { quantity: true, total: true },
    orderBy: { _sum: { total: 'desc' } },
    take: limit,
  });

  // Get product details
  const variantIds = topProducts.map((p) => p.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { images: { take: 1 } },
      },
    },
  });

  const variantMap = new Map(variants.map((v) => [v.id, v]));

  return topProducts.map((p) => {
    const variant = variantMap.get(p.variantId);
    return {
      variantId: p.variantId,
      productName: variant?.product.name || 'Unknown',
      variantName: variant?.name || 'Unknown',
      sku: variant?.sku || 'N/A',
      image: variant?.product.images[0]?.url,
      quantitySold: p._sum.quantity || 0,
      revenue: Number(p._sum.total || 0),
    };
  });
}

export async function getRecentOrders(limit = 10) {
  const orders = await prisma.order.findMany({
    where: { deletedAt: null },
    include: {
      customer: true,
      items: true,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber,
    customer: order.customer?.name || order.guestName || 'Guest',
    customerPhone: order.customer?.phone || order.guestPhone,
    total: Number(order.total),
    status: order.status,
    paymentStatus: order.paymentStatus,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0),
    createdAt: order.createdAt,
  }));
}
