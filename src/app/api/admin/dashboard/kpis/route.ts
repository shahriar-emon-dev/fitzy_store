// Admin Dashboard KPIs API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);
    
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const dateFrom = from ? new Date(from) : monthStart;
    const dateTo = to ? new Date(to) : now;

    // Fetch all KPIs in parallel
    const [
      todayOrders,
      monthOrders,
      ordersByStatus,
      todaySales,
      monthSales,
      lowStockCount,
      highRiskCount,
      pendingPayments,
      openTickets,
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
          status: { notIn: ['CANCELLED', 'DRAFT'] },
          deletedAt: null,
        },
        _sum: { total: true },
      }),
      // Month's sales
      prisma.order.aggregate({
        where: {
          createdAt: { gte: monthStart },
          status: { notIn: ['CANCELLED', 'DRAFT'] },
          deletedAt: null,
        },
        _sum: { total: true },
      }),
      // Low stock products
      prisma.stockItem.count({
        where: {
          quantity: { lte: 10 },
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
      // Pending payments
      prisma.payment.count({
        where: {
          status: 'PENDING',
        },
      }),
      // Open tickets
      prisma.supportTicket.count({
        where: {
          status: { in: ['OPEN', 'IN_PROGRESS'] },
        },
      }),
    ]);

    // Transform status counts
    const statusCounts: Record<string, number> = {};
    ordersByStatus.forEach((s) => {
      statusCounts[s.status] = s._count;
    });

    // Calculate COD due
    const codStats = await prisma.order.aggregate({
      where: {
        status: 'DELIVERED',
        paymentStatus: { not: 'PAID' },
        deletedAt: null,
      },
      _sum: { dueAmount: true },
    });

    // Calculate profit (simplified)
    const deliveredOrders = await prisma.order.findMany({
      where: {
        createdAt: { gte: monthStart },
        status: 'DELIVERED',
        deletedAt: null,
      },
      include: { items: true },
    });

    let netProfit = 0;
    deliveredOrders.forEach((order) => {
      const revenue = Number(order.total);
      const cost = order.items.reduce(
        (sum, item) => sum + Number(item.costPrice) * item.quantity,
        0
      );
      netProfit += revenue - cost - Number(order.shippingCost);
    });

    const kpis = {
      todaySales: Number(todaySales._sum.total || 0),
      todayOrders,
      monthSales: Number(monthSales._sum.total || 0),
      monthOrders,
      pendingOrders: statusCounts['PENDING'] || 0,
      confirmedOrders: statusCounts['CONFIRMED'] || 0,
      processingOrders: statusCounts['PROCESSING'] || 0,
      shippedOrders: statusCounts['SHIPPED'] || 0,
      deliveredOrders: statusCounts['DELIVERED'] || 0,
      rtoOrders: statusCounts['RTO'] || 0,
      cancelledOrders: statusCounts['CANCELLED'] || 0,
      codDue: Number(codStats._sum.dueAmount || 0),
      netProfit,
      lowStockProducts: lowStockCount,
      highRiskOrders: highRiskCount,
      pendingPayments,
      openTickets,
    };

    return NextResponse.json({
      success: true,
      data: kpis,
    });
  } catch (error) {
    console.error('Error fetching KPIs:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch KPIs' } },
      { status: 500 }
    );
  }
}
