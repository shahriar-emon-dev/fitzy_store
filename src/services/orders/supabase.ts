// Order Service - Supabase Implementation
// Business logic for order management using Supabase
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse, type PaginatedResponse } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type Order = Database['public']['Tables']['orders']['Row'];
type OrderInsert = Database['public']['Tables']['orders']['Insert'];
type OrderItem = Database['public']['Tables']['order_items']['Row'];
type OrderAddress = Database['public']['Tables']['order_addresses']['Row'];

export type OrderStatus = 
  | 'DRAFT' | 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'PACKED' 
  | 'SHIPPED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'RETURNED' | 'CANCELLED' | 'RTO';

export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
export type ShippingZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';

export interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  customerId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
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
    zone: ShippingZone;
    postalCode?: string;
  };
  shippingCost: number;
  discount?: number;
  couponCode?: string;
  customerNote?: string;
  paymentMethod?: string;
}

export interface OrderWithRelations extends Order {
  customer?: Database['public']['Tables']['customers']['Row'] | null;
  items?: OrderItem[];
  address?: OrderAddress | null;
  payments?: Database['public']['Tables']['payments']['Row'][];
  shipments?: Database['public']['Tables']['shipments']['Row'][];
  tags?: { id: string; name: string }[];
  status_history?: { id: string; status: string; created_at: string; note?: string }[];
}

// Generate unique order number
function generateOrderNumber(): string {
  const prefix = 'ORD';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}${random}`;
}

// Generate invoice number
function generateInvoiceNumber(): string {
  const prefix = 'INV';
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}${month}${random}`;
}

// Valid status transitions
const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ['PENDING', 'CANCELLED'],
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'RTO'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'RTO'],
  DELIVERED: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
  RTO: [],
};

// ==================== Order CRUD ====================

export async function getOrders(
  filters: OrderFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<OrderWithRelations>> {
  const { from, to } = buildPaginationRange(page, perPage);

  let query = supabaseAdmin
    .from('orders')
    .select(`
      *,
      customer:customers(*),
      items:order_items(*),
      address:order_addresses(*),
      payments(*),
      shipments(*),
      tags:order_tags(*),
      status_history:order_status_history(*)
    `, { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  // Apply filters
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.paymentStatus) {
    query = query.eq('payment_status', filters.paymentStatus);
  }
  if (filters.customerId) {
    query = query.eq('customer_id', filters.customerId);
  }
  if (filters.isFlagged !== undefined) {
    query = query.eq('is_flagged', filters.isFlagged);
  }
  if (filters.search) {
    query = query.or(`order_number.ilike.%${filters.search}%,guest_phone.ilike.%${filters.search}%,guest_name.ilike.%${filters.search}%`);
  }
  if (filters.dateFrom) {
    query = query.gte('created_at', filters.dateFrom);
  }
  if (filters.dateTo) {
    query = query.lte('created_at', filters.dateTo);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

export async function getOrderById(id: string): Promise<OrderWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      customer:customers(*),
      items:order_items(*),
      address:order_addresses(*),
      payments(*),
      shipments(*),
      tags:order_tags(*),
      status_history:order_status_history(*)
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

export async function getOrderByNumber(orderNumber: string): Promise<OrderWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      customer:customers(*),
      items:order_items(*),
      address:order_addresses(*),
      payments(*),
      shipments(*),
      tags:order_tags(*),
      status_history:order_status_history(*)
    `)
    .eq('order_number', orderNumber)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderWithRelations> {
  // Calculate totals
  const subtotal = input.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const total = subtotal + input.shippingCost - (input.discount || 0);
  const dueAmount = total; // For COD or unpaid orders

  const orderNumber = generateOrderNumber();

  // Create order
  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert({
      order_number: orderNumber,
      customer_id: input.customerId,
      status: 'PENDING',
      payment_status: 'UNPAID',
      subtotal,
      shipping_cost: input.shippingCost,
      discount: input.discount || 0,
      tax: 0,
      total,
      paid_amount: 0,
      due_amount: dueAmount,
      guest_name: input.guestName,
      guest_phone: input.guestPhone,
      guest_email: input.guestEmail,
      shipping_zone: input.shippingAddress.zone,
      customer_note: input.customerNote,
      risk_score: 0,
      is_flagged: false,
    })
    .select()
    .single();

  if (orderError) throw orderError;

  // Get variant details for order items
  const variantIds = input.items.map(item => item.variantId);
  const { data: variants } = await supabaseAdmin
    .from('product_variants')
    .select('*, product:products(name)')
    .in('id', variantIds);

  type VariantRow = { id: string; name: string; sku: string; product: { name: string } | null };
  const variantMap = new Map((variants as VariantRow[] | null)?.map(v => [v.id, v]) || []);

  // Create order items
  const orderItems = input.items.map(item => {
    const variant = variantMap.get(item.variantId);
    return {
      order_id: order.id,
      variant_id: item.variantId,
      product_name: variant?.product?.name || 'Unknown Product',
      variant_name: variant?.name || 'Default',
      sku: variant?.sku || '',
      quantity: item.quantity,
      unit_price: item.unitPrice,
      cost_price: item.costPrice,
      discount: 0,
      total: item.unitPrice * item.quantity,
    };
  });

  const { error: itemsError } = await supabaseAdmin
    .from('order_items')
    .insert(orderItems);

  if (itemsError) throw itemsError;

  // Create shipping address
  const { error: addressError } = await supabaseAdmin
    .from('order_addresses')
    .insert({
      order_id: order.id,
      name: input.shippingAddress.name,
      phone: input.shippingAddress.phone,
      address: input.shippingAddress.address,
      area: input.shippingAddress.area,
      city: input.shippingAddress.city,
      zone: input.shippingAddress.zone,
      postal_code: input.shippingAddress.postalCode,
    });

  if (addressError) throw addressError;

  // Create initial status history
  await supabaseAdmin
    .from('order_status_history')
    .insert({
      order_id: order.id,
      status: 'PENDING',
      note: 'Order placed',
    });

  // Create coupon snapshot if used
  if (input.couponCode) {
    await supabaseAdmin
      .from('order_discount_snapshots')
      .insert({
        order_id: order.id,
        coupon_code: input.couponCode,
        discount_type: 'FIXED',
        discount_value: input.discount || 0,
      });
  }

  // Return full order
  return getOrderById(order.id) as Promise<OrderWithRelations>;
}

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string,
  changedBy?: string
): Promise<OrderWithRelations> {
  // Get current order
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found');

  // Validate transition
  const validTransitions = STATUS_TRANSITIONS[order.status as OrderStatus] || [];
  if (!validTransitions.includes(newStatus)) {
    throw new Error(`Invalid status transition from ${order.status} to ${newStatus}`);
  }

  // Update order status with appropriate timestamps
  const updateData: any = { status: newStatus };
  
  if (newStatus === 'CONFIRMED') updateData.confirmed_at = new Date().toISOString();
  if (newStatus === 'SHIPPED') updateData.shipped_at = new Date().toISOString();
  if (newStatus === 'DELIVERED') updateData.delivered_at = new Date().toISOString();
  if (newStatus === 'CANCELLED') updateData.cancelled_at = new Date().toISOString();

  const { error: updateError } = await supabaseAdmin
    .from('orders')
    .update(updateData)
    .eq('id', orderId);

  if (updateError) throw updateError;

  // Add status history entry
  await supabaseAdmin
    .from('order_status_history')
    .insert({
      order_id: orderId,
      status: newStatus,
      note,
      changed_by: changedBy,
    });

  // If delivered, update customer stats
  if (newStatus === 'DELIVERED' && order.customer_id) {
    await supabaseAdmin.rpc('update_customer_stats', {
      p_customer_id: order.customer_id,
      p_order_total: order.total,
    });
  }

  return getOrderById(orderId) as Promise<OrderWithRelations>;
}

export async function cancelOrder(
  orderId: string,
  reason?: string,
  cancelledBy?: string
): Promise<OrderWithRelations> {
  const order = await getOrderById(orderId);
  if (!order) throw new Error('Order not found');

  // Can only cancel orders that haven't shipped
  const cancellableStatuses: OrderStatus[] = ['DRAFT', 'PENDING', 'CONFIRMED', 'PROCESSING', 'PACKED'];
  if (!cancellableStatuses.includes(order.status as OrderStatus)) {
    throw new Error('Order cannot be cancelled at this stage');
  }

  return updateOrderStatus(orderId, 'CANCELLED', reason || 'Order cancelled', cancelledBy);
}

// ==================== Order Statistics ====================

export async function getOrderStats(dateFrom?: string, dateTo?: string) {
  let query = supabaseAdmin
    .from('orders')
    .select('*')
    .is('deleted_at', null);

  if (dateFrom) query = query.gte('created_at', dateFrom);
  if (dateTo) query = query.lte('created_at', dateTo);

  const { data: orders, error } = await query;
  if (error) throw error;

  const stats = {
    totalOrders: 0,
    totalRevenue: 0,
    byStatus: {} as Record<string, number>,
    byPaymentStatus: {} as Record<string, number>,
  };

  orders?.forEach(order => {
    stats.totalOrders++;
    stats.totalRevenue += Number(order.total);
    stats.byStatus[order.status] = (stats.byStatus[order.status] || 0) + 1;
    stats.byPaymentStatus[order.payment_status] = (stats.byPaymentStatus[order.payment_status] || 0) + 1;
  });

  return stats;
}

// ==================== Bulk Operations ====================

export async function bulkUpdateOrderStatus(
  orderIds: string[],
  status: OrderStatus,
  changedBy?: string
): Promise<void> {
  // Update all orders
  const { error } = await supabaseAdmin
    .from('orders')
    .update({ status })
    .in('id', orderIds);

  if (error) throw error;

  // Add status history for all
  const historyEntries = orderIds.map(orderId => ({
    order_id: orderId,
    status,
    note: 'Bulk status update',
    changed_by: changedBy,
  }));

  await supabaseAdmin.from('order_status_history').insert(historyEntries);
}

// ==================== Customer Orders ====================

export async function getCustomerOrders(
  customerId: string,
  page = 1,
  perPage = 10
): Promise<PaginatedResponse<OrderWithRelations>> {
  return getOrders({ customerId }, page, perPage);
}

export async function getOrderForCustomer(
  orderId: string,
  customerId: string
): Promise<OrderWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      *,
      items:order_items(*),
      address:order_addresses(*),
      payments(*),
      shipments(*),
      status_history:order_status_history(*)
    `)
    .eq('id', orderId)
    .eq('customer_id', customerId)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

// ==================== Order Tracking (Public) ====================

export async function getOrderTracking(orderNumber: string, phone: string) {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(`
      id,
      order_number,
      status,
      created_at,
      confirmed_at,
      shipped_at,
      delivered_at,
      items:order_items(product_name, variant_name, quantity),
      address:order_addresses(city, area),
      status_history:order_status_history(status, note, created_at),
      shipments(tracking_number, carrier_name, status)
    `)
    .eq('order_number', orderNumber)
    .or(`guest_phone.eq.${phone},customer_id.in.(select id from customers where phone = '${phone}')`)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}
