// Dashboard Service - Supabase Implementation
// Business logic for dashboard metrics using Supabase
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

export interface DashboardKPIs {
  todaySales: number;
  todayOrders: number;
  monthSales: number;
  monthOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  rtoOrders: number;
  codDue: number;
  codCollected: number;
  netProfit: number;
  lowStockProducts: number;
  highRiskOrders: number;
  pendingPayments: number;
  openTickets: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface DashboardCharts {
  salesTrend: ChartDataPoint[];
  ordersTrend: ChartDataPoint[];
  ordersByStatus: { status: string; count: number; color: string }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  revenueByCategory: { category: string; revenue: number }[];
}

// ==================== KPIs ====================

export async function getDashboardKPIs(): Promise<DashboardKPIs> {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // Fetch all data in parallel
  const [
    todayOrdersResult,
    monthOrdersResult,
    ordersByStatusResult,
    deliveredOrdersResult,
    lowStockResult,
    highRiskResult,
    pendingPaymentsResult,
    openTicketsResult,
  ] = await Promise.all([
    // Today's orders
    supabaseAdmin
      .from('orders')
      .select('total')
      .gte('created_at', todayStart)
      .is('deleted_at', null),
    
    // This month's orders
    supabaseAdmin
      .from('orders')
      .select('total')
      .gte('created_at', monthStart)
      .is('deleted_at', null),
    
    // Orders by status
    supabaseAdmin
      .from('orders')
      .select('status')
      .is('deleted_at', null),
    
    // Delivered orders for COD calculation
    supabaseAdmin
      .from('orders')
      .select('total, paid_amount')
      .eq('status', 'DELIVERED')
      .is('deleted_at', null),
    
    // Low stock count
    supabaseAdmin
      .from('stock_items')
      .select('id')
      .lte('quantity', 10),
    
    // High risk orders
    supabaseAdmin
      .from('orders')
      .select('id')
      .eq('is_flagged', true)
      .eq('status', 'PENDING')
      .is('deleted_at', null),
    
    // Pending payment verifications
    supabaseAdmin
      .from('payments')
      .select('id')
      .eq('status', 'PENDING'),
    
    // Open support tickets
    supabaseAdmin
      .from('support_tickets')
      .select('id')
      .in('status', ['OPEN', 'IN_PROGRESS']),
  ]);

  // Calculate KPIs
  const todayOrders = todayOrdersResult.data || [];
  const monthOrders = monthOrdersResult.data || [];
  const ordersByStatus = ordersByStatusResult.data || [];
  const deliveredOrders = deliveredOrdersResult.data || [];

  const todaySales = todayOrders.reduce((sum: number, o: { total: number }) => sum + Number(o.total), 0);
  const monthSales = monthOrders.reduce((sum: number, o: { total: number }) => sum + Number(o.total), 0);

  // Count by status
  const statusCounts: Record<string, number> = {};
  ordersByStatus.forEach((o: { status: string }) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });

  // COD calculations
  const codCollected = deliveredOrders.reduce((sum: number, o: { paid_amount: number }) => sum + Number(o.paid_amount), 0);
  const codDue = deliveredOrders.reduce((sum: number, o: { total: number; paid_amount: number }) => sum + (Number(o.total) - Number(o.paid_amount)), 0);

  // Calculate profit (simplified - revenue - cost)
  const { data: monthOrdersForProfit } = await supabaseAdmin
    .from('orders')
    .select(`
      total,
      items:order_items(cost_price, quantity)
    `)
    .gte('created_at', monthStart)
    .eq('status', 'DELIVERED')
    .is('deleted_at', null);

  let netProfit = 0;
  monthOrdersForProfit?.forEach((order: any) => {
    const revenue = Number(order.total);
    const cost = order.items?.reduce((sum: number, item: any) => 
      sum + (Number(item.cost_price) * item.quantity), 0) || 0;
    netProfit += revenue - cost;
  });

  return {
    todaySales,
    todayOrders: todayOrders.length,
    monthSales,
    monthOrders: monthOrders.length,
    pendingOrders: statusCounts['PENDING'] || 0,
    confirmedOrders: statusCounts['CONFIRMED'] || 0,
    processingOrders: statusCounts['PROCESSING'] || 0,
    shippedOrders: statusCounts['SHIPPED'] || 0,
    deliveredOrders: statusCounts['DELIVERED'] || 0,
    rtoOrders: statusCounts['RTO'] || 0,
    codDue,
    codCollected,
    netProfit,
    lowStockProducts: lowStockResult.data?.length || 0,
    highRiskOrders: highRiskResult.data?.length || 0,
    pendingPayments: pendingPaymentsResult.data?.length || 0,
    openTickets: openTicketsResult.data?.length || 0,
  };
}

// ==================== Charts ====================

export async function getDashboardCharts(
  dateFrom: string,
  dateTo: string,
  groupBy: 'day' | 'week' | 'month' = 'day'
): Promise<DashboardCharts> {
  // Get orders for the period
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select(`
      id,
      total,
      status,
      created_at,
      items:order_items(
        product_name,
        quantity,
        total
      )
    `)
    .gte('created_at', dateFrom)
    .lte('created_at', dateTo)
    .is('deleted_at', null);

  // Group by date for trends
  const salesByDate: Record<string, number> = {};
  const ordersByDate: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  const productSales: Record<string, { quantity: number; revenue: number }> = {};

  type DashboardOrder = {
    id: string;
    total: number;
    status: string;
    created_at: string;
    items: { product_name: string; quantity: number; total: number }[] | null;
  };

  (orders as DashboardOrder[] | null)?.forEach(order => {
    const date = new Date(order.created_at).toISOString().split('T')[0];
    
    // Sales trend
    salesByDate[date] = (salesByDate[date] || 0) + Number(order.total);
    
    // Orders trend
    ordersByDate[date] = (ordersByDate[date] || 0) + 1;
    
    // Status counts
    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;

    // Product sales
    (order.items as any[])?.forEach((item: any) => {
      if (!productSales[item.product_name]) {
        productSales[item.product_name] = { quantity: 0, revenue: 0 };
      }
      productSales[item.product_name].quantity += item.quantity;
      productSales[item.product_name].revenue += Number(item.total);
    });
  });

  // Convert to chart format
  const salesTrend = Object.entries(salesByDate)
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const ordersTrend = Object.entries(ordersByDate)
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const statusColors: Record<string, string> = {
    PENDING: '#EAB308',
    CONFIRMED: '#3B82F6',
    PROCESSING: '#6366F1',
    PACKED: '#8B5CF6',
    SHIPPED: '#06B6D4',
    OUT_FOR_DELIVERY: '#14B8A6',
    DELIVERED: '#22C55E',
    RETURNED: '#F97316',
    CANCELLED: '#EF4444',
    RTO: '#DC2626',
  };

  const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    count,
    color: statusColors[status] || '#6B7280',
  }));

  const topProducts = Object.entries(productSales)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  return {
    salesTrend,
    ordersTrend,
    ordersByStatus,
    topProducts,
    revenueByCategory: [], // TODO: Implement category revenue
  };
}

// ==================== Recent Activity ====================

export async function getRecentOrders(limit = 10) {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      id,
      order_number,
      status,
      total,
      created_at,
      customer:customers(name, phone),
      guest_name,
      guest_phone
    `)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;

  type RecentOrder = {
    id: string;
    order_number: string;
    status: string;
    total: number;
    created_at: string;
    customer: { name: string; phone: string } | null;
    guest_name: string | null;
    guest_phone: string | null;
  };

  return (data as RecentOrder[] | null)?.map(order => ({
    ...order,
    customerName: order.customer?.name || order.guest_name || 'Guest',
    customerPhone: order.customer?.phone || order.guest_phone || '',
  })) || [];
}

export async function getRecentPayments(limit = 10) {
  const { data, error } = await supabaseAdmin
    .from('payments')
    .select(`
      id,
      amount,
      method,
      status,
      created_at,
      order:orders(order_number)
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getLowStockAlerts(limit = 10) {
  const { data, error } = await supabaseAdmin
    .from('stock_items')
    .select(`
      id,
      quantity,
      low_stock_threshold,
      variant:product_variants(
        sku,
        name,
        product:products(name)
      )
    `)
    .lte('quantity', 10)
    .order('quantity', { ascending: true })
    .limit(limit);

  if (error) throw error;

  return data?.map((item: any) => ({
    id: item.id,
    sku: item.variant?.sku,
    productName: item.variant?.product?.name,
    variantName: item.variant?.name,
    stock: item.quantity,
    threshold: item.low_stock_threshold,
  })) || [];
}

// ==================== Sales Summary ====================

export async function getSalesSummary(period: 'today' | 'week' | 'month' | 'year') {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
  }

  const { data: orders, error } = await supabaseAdmin
    .from('orders')
    .select('total, status, payment_status')
    .gte('created_at', startDate.toISOString())
    .is('deleted_at', null);

  if (error) throw error;

  const summary = {
    totalOrders: orders?.length || 0,
    totalRevenue: 0,
    paidOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0,
  };

  orders?.forEach((order: { total: number; status: string; payment_status: string }) => {
    summary.totalRevenue += Number(order.total);
    if (order.payment_status === 'PAID') summary.paidOrders++;
    if (order.status === 'PENDING') summary.pendingOrders++;
    if (order.status === 'DELIVERED') summary.deliveredOrders++;
    if (order.status === 'CANCELLED') summary.cancelledOrders++;
  });

  return summary;
}
