// Reports Service - Supabase Implementation
// Business logic for analytics, reports, and data exports
import { supabaseAdmin } from '@/lib/supabase/admin';

export type ReportPeriod = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'custom';
export type ReportType = 'SALES' | 'ORDERS' | 'PRODUCTS' | 'CUSTOMERS' | 'INVENTORY' | 'FINANCE';

interface DateRange {
  startDate: string;
  endDate: string;
}

// ==================== Date Range Helpers ====================

export function getDateRangeForPeriod(period: ReportPeriod, customRange?: DateRange): DateRange {
  const now = new Date();
  let startDate: Date;
  let endDate: Date = now;

  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'yesterday':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 59, 59);
      break;
    case 'this_week':
      const dayOfWeek = now.getDay();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
      break;
    case 'last_week':
      const lastWeekDay = now.getDay();
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - lastWeekDay - 7);
      endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - lastWeekDay - 1, 23, 59, 59);
      break;
    case 'this_month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'last_month':
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      break;
    case 'this_year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    case 'custom':
      if (!customRange) throw new Error('Custom range required');
      return customRange;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
}

// ==================== Sales Reports ====================

export async function getSalesReport(period: ReportPeriod, customRange?: DateRange) {
  const { startDate, endDate } = getDateRangeForPeriod(period, customRange);

  // Get all orders in range
  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select('total_amount, status, payment_status, created_at')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  const allOrders = orders || [];
  const paidOrders = allOrders.filter(o => o.payment_status === 'PAID');
  const completedOrders = allOrders.filter(o => o.status === 'DELIVERED');

  // Calculate metrics
  const totalOrders = allOrders.length;
  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total_amount, 0);
  const averageOrderValue = paidOrders.length > 0 ? totalRevenue / paidOrders.length : 0;

  // Daily breakdown
  const dailySales: Record<string, { orders: number; revenue: number }> = {};
  paidOrders.forEach(order => {
    const date = order.created_at.split('T')[0];
    if (!dailySales[date]) {
      dailySales[date] = { orders: 0, revenue: 0 };
    }
    dailySales[date].orders++;
    dailySales[date].revenue += order.total_amount;
  });

  // Status breakdown
  const ordersByStatus = allOrders.reduce((acc: Record<string, number>, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  return {
    period: { startDate, endDate },
    summary: {
      totalOrders,
      totalRevenue,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      completedOrders: completedOrders.length,
      conversionRate: totalOrders > 0 ? (completedOrders.length / totalOrders) * 100 : 0,
    },
    dailySales,
    ordersByStatus,
  };
}

export async function getSalesComparison(
  currentPeriod: ReportPeriod,
  comparisonPeriod: ReportPeriod
) {
  const current = await getSalesReport(currentPeriod);
  const previous = await getSalesReport(comparisonPeriod);

  const calculateChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  return {
    current,
    previous,
    changes: {
      orders: calculateChange(current.summary.totalOrders, previous.summary.totalOrders),
      revenue: calculateChange(current.summary.totalRevenue, previous.summary.totalRevenue),
      averageOrderValue: calculateChange(current.summary.averageOrderValue, previous.summary.averageOrderValue),
    },
  };
}

// ==================== Product Reports ====================

export async function getProductPerformanceReport(period: ReportPeriod, customRange?: DateRange) {
  const { startDate, endDate } = getDateRangeForPeriod(period, customRange);

  // Get order items with product info
  const { data: orderItems } = await supabaseAdmin
    .from('order_items')
    .select(`
      product_id,
      quantity,
      unit_price,
      total_price,
      product:products(name, sku, category_id),
      order:orders(created_at, status, payment_status)
    `)
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  // Aggregate by product
  const productStats: Record<string, {
    name: string;
    sku: string;
    quantity: number;
    revenue: number;
    orders: number;
  }> = {};

  (orderItems || []).forEach(item => {
    const order = item.order as any;
    if (order?.payment_status !== 'PAID') return;

    const productId = item.product_id;
    const product = item.product as any;

    if (!productStats[productId]) {
      productStats[productId] = {
        name: product?.name || 'Unknown',
        sku: product?.sku || '',
        quantity: 0,
        revenue: 0,
        orders: 0,
      };
    }

    productStats[productId].quantity += item.quantity;
    productStats[productId].revenue += item.total_price;
    productStats[productId].orders++;
  });

  // Sort by revenue
  const topProducts = Object.entries(productStats)
    .map(([id, stats]) => ({ id, ...stats }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 20);

  return {
    period: { startDate, endDate },
    topProducts,
    totalProducts: Object.keys(productStats).length,
  };
}

export async function getLowStockReport(threshold: number = 10) {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(`
      id, name, sku, stock_quantity, reorder_point,
      category:categories(name),
      variants:product_variants(id, name, sku, stock_quantity)
    `)
    .eq('status', 'ACTIVE')
    .lt('stock_quantity', threshold)
    .order('stock_quantity', { ascending: true });

  if (error) throw error;

  // Also check variants
  const { data: lowStockVariants } = await supabaseAdmin
    .from('product_variants')
    .select(`
      id, name, sku, stock_quantity,
      product:products(id, name, sku)
    `)
    .lt('stock_quantity', threshold)
    .order('stock_quantity', { ascending: true });

  return {
    products: data || [],
    variants: lowStockVariants || [],
    totalLowStock: (data?.length || 0) + (lowStockVariants?.length || 0),
  };
}

// ==================== Customer Reports ====================

export async function getCustomerReport(period: ReportPeriod, customRange?: DateRange) {
  const { startDate, endDate } = getDateRangeForPeriod(period, customRange);

  // New customers
  const { count: newCustomers } = await supabaseAdmin
    .from('customers')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  // Top customers by orders
  const { data: customerOrders } = await supabaseAdmin
    .from('orders')
    .select(`
      customer_id,
      total_amount,
      customer:customers(id, name, phone, email)
    `)
    .gte('created_at', startDate)
    .lte('created_at', endDate)
    .eq('payment_status', 'PAID');

  // Aggregate customer stats
  const customerStats: Record<string, {
    id: string;
    name: string;
    phone: string;
    email?: string;
    orders: number;
    totalSpent: number;
  }> = {};

  (customerOrders || []).forEach(order => {
    if (!order.customer_id) return;
    const customer = order.customer as any;

    if (!customerStats[order.customer_id]) {
      customerStats[order.customer_id] = {
        id: order.customer_id,
        name: customer?.name || 'Unknown',
        phone: customer?.phone || '',
        email: customer?.email,
        orders: 0,
        totalSpent: 0,
      };
    }

    customerStats[order.customer_id].orders++;
    customerStats[order.customer_id].totalSpent += order.total_amount;
  });

  const topCustomers = Object.values(customerStats)
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 20);

  // Customer retention (repeat customers)
  const repeatCustomers = Object.values(customerStats).filter(c => c.orders > 1).length;
  const uniqueCustomers = Object.keys(customerStats).length;

  return {
    period: { startDate, endDate },
    newCustomers: newCustomers || 0,
    uniqueCustomers,
    repeatCustomers,
    repeatRate: uniqueCustomers > 0 ? (repeatCustomers / uniqueCustomers) * 100 : 0,
    topCustomers,
  };
}

// ==================== Inventory Reports ====================

export async function getInventoryReport() {
  // Total inventory value
  const { data: products } = await supabaseAdmin
    .from('products')
    .select('stock_quantity, cost_price, price')
    .eq('status', 'ACTIVE');

  const totalItems = (products || []).reduce((sum, p) => sum + p.stock_quantity, 0);
  const totalCost = (products || []).reduce((sum, p) => sum + (p.stock_quantity * (p.cost_price || 0)), 0);
  const totalRetailValue = (products || []).reduce((sum, p) => sum + (p.stock_quantity * p.price), 0);

  // Stock movements summary
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: movements } = await supabaseAdmin
    .from('stock_movements')
    .select('type, quantity')
    .gte('created_at', thirtyDaysAgo.toISOString());

  const movementStats = {
    received: 0,
    sold: 0,
    adjusted: 0,
    returned: 0,
  };

  (movements || []).forEach(m => {
    if (m.type === 'IN' || m.type === 'PURCHASE') movementStats.received += m.quantity;
    else if (m.type === 'SALE') movementStats.sold += Math.abs(m.quantity);
    else if (m.type === 'ADJUSTMENT') movementStats.adjusted += m.quantity;
    else if (m.type === 'RETURN') movementStats.returned += m.quantity;
  });

  return {
    summary: {
      totalItems,
      totalCost,
      totalRetailValue,
      potentialProfit: totalRetailValue - totalCost,
    },
    movements: movementStats,
    lowStock: await getLowStockReport(),
  };
}

// ==================== Export Reports ====================

export async function exportOrdersCSV(period: ReportPeriod, customRange?: DateRange) {
  const { startDate, endDate } = getDateRangeForPeriod(period, customRange);

  const { data: orders } = await supabaseAdmin
    .from('orders')
    .select(`
      order_number,
      status,
      payment_status,
      subtotal,
      shipping_cost,
      discount_amount,
      total_amount,
      created_at,
      customer:customers(name, phone, email),
      shipping_address
    `)
    .gte('created_at', startDate)
    .lte('created_at', endDate)
    .order('created_at', { ascending: false });

  // Convert to CSV rows
  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Phone',
    'Email',
    'Status',
    'Payment Status',
    'Subtotal',
    'Shipping',
    'Discount',
    'Total',
    'City',
  ];

  const rows = (orders || []).map(order => {
    const customer = order.customer as any;
    const address = order.shipping_address as any;
    return [
      order.order_number,
      new Date(order.created_at).toLocaleDateString(),
      customer?.name || '',
      customer?.phone || '',
      customer?.email || '',
      order.status,
      order.payment_status,
      order.subtotal,
      order.shipping_cost,
      order.discount_amount,
      order.total_amount,
      address?.city || '',
    ];
  });

  return { headers, rows };
}

export async function exportProductsCSV() {
  const { data: products } = await supabaseAdmin
    .from('products')
    .select(`
      name,
      sku,
      barcode,
      status,
      price,
      cost_price,
      stock_quantity,
      category:categories(name),
      brand:brands(name)
    `)
    .order('name', { ascending: true });

  const headers = [
    'Name',
    'SKU',
    'Barcode',
    'Status',
    'Price',
    'Cost',
    'Stock',
    'Category',
    'Brand',
  ];

  const rows = (products || []).map(product => [
    product.name,
    product.sku,
    product.barcode || '',
    product.status,
    product.price,
    product.cost_price || '',
    product.stock_quantity,
    (product.category as any)?.name || '',
    (product.brand as any)?.name || '',
  ]);

  return { headers, rows };
}

export async function exportCustomersCSV() {
  const { data: customers } = await supabaseAdmin
    .from('customers')
    .select(`
      name,
      phone,
      email,
      status,
      total_orders,
      total_spent,
      risk_level,
      created_at
    `)
    .order('created_at', { ascending: false });

  const headers = [
    'Name',
    'Phone',
    'Email',
    'Status',
    'Total Orders',
    'Total Spent',
    'Risk Level',
    'Created At',
  ];

  const rows = (customers || []).map(customer => [
    customer.name,
    customer.phone,
    customer.email || '',
    customer.status,
    customer.total_orders,
    customer.total_spent,
    customer.risk_level,
    new Date(customer.created_at).toLocaleDateString(),
  ]);

  return { headers, rows };
}

// ==================== Schedule Reports ====================

export async function getScheduledReports() {
  const { data, error } = await supabaseAdmin
    .from('scheduled_reports')
    .select(`
      *,
      created_by:users(id, name)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function createScheduledReport(data: {
  name: string;
  type: ReportType;
  schedule: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  recipients: string[];
  createdById: string;
  filters?: any;
}) {
  const { data: report, error } = await supabaseAdmin
    .from('scheduled_reports')
    .insert({
      name: data.name,
      report_type: data.type,
      schedule: data.schedule,
      recipients: data.recipients,
      created_by: data.createdById,
      filters: data.filters,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return report;
}
