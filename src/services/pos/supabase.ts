// POS (Point of Sale) Service - Supabase Implementation
// Business logic for in-store sales and register management
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type POSSessionStatus = 'OPEN' | 'CLOSED' | 'SUSPENDED';
export type POSPaymentMethod = 'CASH' | 'CARD' | 'MOBILE' | 'MIXED';

export interface POSSessionFilters {
  status?: POSSessionStatus;
  registerId?: string;
  userId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

// ==================== Registers ====================

export async function getRegisters() {
  const { data, error } = await supabaseAdmin
    .from('pos_registers')
    .select(`
      *,
      current_session:pos_sessions(
        id, status, opening_balance, cash_sales, card_sales,
        user:users(id, name)
      )
    `)
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) throw error;

  // Get only open sessions
  return (data || []).map(register => ({
    ...register,
    current_session: (register.current_session as any[])?.find(s => s.status === 'OPEN'),
  }));
}

export async function getRegisterById(registerId: string) {
  const { data, error } = await supabaseAdmin
    .from('pos_registers')
    .select(`
      *,
      sessions:pos_sessions(
        id, status, opening_balance, closing_balance, 
        cash_sales, card_sales, created_at, closed_at,
        user:users(id, name)
      )
    `)
    .eq('id', registerId)
    .single();

  if (error) throw error;
  return data;
}

export async function createRegister(data: { name: string; location?: string }) {
  const { data: register, error } = await supabaseAdmin
    .from('pos_registers')
    .insert({
      name: data.name,
      location: data.location,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return register;
}

// ==================== Sessions ====================

export async function openSession(
  registerId: string,
  userId: string,
  openingBalance: number
) {
  // Check if register already has an open session
  const { data: existingSession } = await supabaseAdmin
    .from('pos_sessions')
    .select('id')
    .eq('register_id', registerId)
    .eq('status', 'OPEN')
    .single();

  if (existingSession) {
    throw new Error('Register already has an open session');
  }

  const { data: session, error } = await supabaseAdmin
    .from('pos_sessions')
    .insert({
      register_id: registerId,
      user_id: userId,
      opening_balance: openingBalance,
      cash_sales: 0,
      card_sales: 0,
      mobile_sales: 0,
      refunds: 0,
      status: 'OPEN',
    })
    .select()
    .single();

  if (error) throw error;
  return session;
}

export async function closeSession(
  sessionId: string,
  countedCash: number,
  notes?: string
) {
  // Get session totals
  const { data: session } = await supabaseAdmin
    .from('pos_sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  if (!session) throw new Error('Session not found');

  const expectedCash = session.opening_balance + session.cash_sales - session.refunds;
  const difference = countedCash - expectedCash;

  const { data: closedSession, error } = await supabaseAdmin
    .from('pos_sessions')
    .update({
      status: 'CLOSED',
      closing_balance: countedCash,
      cash_difference: difference,
      notes,
      closed_at: new Date().toISOString(),
    })
    .eq('id', sessionId)
    .select()
    .single();

  if (error) throw error;
  return closedSession;
}

export async function getSessionById(sessionId: string) {
  const { data, error } = await supabaseAdmin
    .from('pos_sessions')
    .select(`
      *,
      register:pos_registers(id, name, location),
      user:users(id, name),
      transactions:pos_transactions(*)
    `)
    .eq('id', sessionId)
    .single();

  if (error) throw error;
  return data;
}

export async function getSessions(filters: POSSessionFilters = {}) {
  const { status, registerId, userId, dateFrom, dateTo, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('pos_sessions')
    .select(`
      *,
      register:pos_registers(id, name),
      user:users(id, name)
    `, { count: 'exact' });

  if (status) query = query.eq('status', status);
  if (registerId) query = query.eq('register_id', registerId);
  if (userId) query = query.eq('user_id', userId);
  if (dateFrom) query = query.gte('created_at', dateFrom);
  if (dateTo) query = query.lte('created_at', dateTo);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

// ==================== POS Transactions (Sales) ====================

export interface POSCartItem {
  productId: string;
  variantId?: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  discount?: number;
}

export async function createPOSSale(data: {
  sessionId: string;
  items: POSCartItem[];
  paymentMethod: POSPaymentMethod;
  payments?: Array<{ method: string; amount: number }>;
  customerId?: string;
  discountAmount?: number;
  notes?: string;
}) {
  const session = await getSessionById(data.sessionId);
  if (!session || session.status !== 'OPEN') {
    throw new Error('Session is not open');
  }

  // Calculate totals
  const subtotal = data.items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity - (item.discount || 0);
    return sum + itemTotal;
  }, 0);

  const discount = data.discountAmount || 0;
  const total = subtotal - discount;

  // Generate receipt number
  const receiptNumber = `POS${Date.now().toString(36).toUpperCase()}`;

  // Create transaction
  const { data: transaction, error: txError } = await supabaseAdmin
    .from('pos_transactions')
    .insert({
      session_id: data.sessionId,
      receipt_number: receiptNumber,
      customer_id: data.customerId,
      subtotal,
      discount_amount: discount,
      total_amount: total,
      payment_method: data.paymentMethod,
      payments: data.payments,
      items: data.items,
      notes: data.notes,
      status: 'COMPLETED',
    })
    .select()
    .single();

  if (txError) throw txError;

  // Update session totals
  const updateData: any = {};
  if (data.paymentMethod === 'CASH' || data.payments?.some(p => p.method === 'CASH')) {
    const cashAmount = data.payments?.find(p => p.method === 'CASH')?.amount || total;
    updateData.cash_sales = session.cash_sales + cashAmount;
  }
  if (data.paymentMethod === 'CARD' || data.payments?.some(p => p.method === 'CARD')) {
    const cardAmount = data.payments?.find(p => p.method === 'CARD')?.amount || total;
    updateData.card_sales = session.card_sales + cardAmount;
  }
  if (data.paymentMethod === 'MOBILE' || data.payments?.some(p => p.method === 'MOBILE')) {
    const mobileAmount = data.payments?.find(p => p.method === 'MOBILE')?.amount || total;
    updateData.mobile_sales = (session.mobile_sales || 0) + mobileAmount;
  }

  await supabaseAdmin
    .from('pos_sessions')
    .update(updateData)
    .eq('id', data.sessionId);

  // Deduct inventory
  for (const item of data.items) {
    await supabaseAdmin.rpc('deduct_stock', {
      p_product_id: item.productId,
      p_variant_id: item.variantId,
      p_quantity: item.quantity,
      p_reason: `POS Sale: ${receiptNumber}`,
    });
  }

  return transaction;
}

export async function refundPOSSale(
  transactionId: string,
  sessionId: string,
  refundItems: Array<{ productId: string; variantId?: string; quantity: number }>,
  refundAmount: number,
  reason: string
) {
  const session = await getSessionById(sessionId);
  if (!session || session.status !== 'OPEN') {
    throw new Error('Session is not open');
  }

  // Get original transaction
  const { data: originalTx } = await supabaseAdmin
    .from('pos_transactions')
    .select('*')
    .eq('id', transactionId)
    .single();

  if (!originalTx) throw new Error('Transaction not found');

  // Create refund record
  const refundNumber = `REF${Date.now().toString(36).toUpperCase()}`;

  const { data: refund, error } = await supabaseAdmin
    .from('pos_transactions')
    .insert({
      session_id: sessionId,
      receipt_number: refundNumber,
      original_transaction_id: transactionId,
      customer_id: originalTx.customer_id,
      subtotal: -refundAmount,
      total_amount: -refundAmount,
      payment_method: 'CASH',
      items: refundItems,
      notes: reason,
      status: 'REFUNDED',
    })
    .select()
    .single();

  if (error) throw error;

  // Update session refunds
  await supabaseAdmin
    .from('pos_sessions')
    .update({
      refunds: session.refunds + refundAmount,
    })
    .eq('id', sessionId);

  // Restore inventory
  for (const item of refundItems) {
    await supabaseAdmin.rpc('adjust_stock', {
      p_product_id: item.productId,
      p_variant_id: item.variantId,
      p_quantity: item.quantity,
      p_reason: `POS Refund: ${refundNumber}`,
    });
  }

  return refund;
}

export async function getTransactionsBySession(sessionId: string) {
  const { data, error } = await supabaseAdmin
    .from('pos_transactions')
    .select(`
      *,
      customer:customers(id, name, phone)
    `)
    .eq('session_id', sessionId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

// ==================== Product Search ====================

export async function searchPOSProducts(query: string, limit: number = 20) {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(`
      id, name, sku, barcode, price, images,
      variants:product_variants(id, name, sku, barcode, price, stock_quantity)
    `)
    .eq('status', 'ACTIVE')
    .or(`name.ilike.%${query}%,sku.ilike.%${query}%,barcode.eq.${query}`)
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getProductByBarcode(barcode: string) {
  // Check product barcode
  const { data: product } = await supabaseAdmin
    .from('products')
    .select(`
      id, name, sku, barcode, price, images,
      variants:product_variants(id, name, sku, barcode, price, stock_quantity)
    `)
    .eq('barcode', barcode)
    .eq('status', 'ACTIVE')
    .single();

  if (product) return { product, variant: null };

  // Check variant barcode
  const { data: variant } = await supabaseAdmin
    .from('product_variants')
    .select(`
      id, name, sku, barcode, price, stock_quantity,
      product:products(id, name, sku, images)
    `)
    .eq('barcode', barcode)
    .single();

  if (variant) {
    return {
      product: variant.product,
      variant: {
        id: variant.id,
        name: variant.name,
        sku: variant.sku,
        price: variant.price,
        stock_quantity: variant.stock_quantity,
      },
    };
  }

  return null;
}

// ==================== POS Reports ====================

export async function getDailySalesReport(date: string) {
  const startOfDay = `${date}T00:00:00`;
  const endOfDay = `${date}T23:59:59`;

  const { data: transactions } = await supabaseAdmin
    .from('pos_transactions')
    .select(`
      total_amount, payment_method, status,
      session:pos_sessions(register:pos_registers(name))
    `)
    .gte('created_at', startOfDay)
    .lte('created_at', endOfDay)
    .eq('status', 'COMPLETED');

  const sales = transactions || [];
  const totalSales = sales.reduce((sum, t) => sum + t.total_amount, 0);
  const totalTransactions = sales.length;

  const byPaymentMethod: Record<string, { count: number; amount: number }> = {};
  const byRegister: Record<string, { count: number; amount: number }> = {};

  sales.forEach(t => {
    // By payment method
    if (!byPaymentMethod[t.payment_method]) {
      byPaymentMethod[t.payment_method] = { count: 0, amount: 0 };
    }
    byPaymentMethod[t.payment_method].count++;
    byPaymentMethod[t.payment_method].amount += t.total_amount;

    // By register
    const registerName = (t.session as any)?.register?.name || 'Unknown';
    if (!byRegister[registerName]) {
      byRegister[registerName] = { count: 0, amount: 0 };
    }
    byRegister[registerName].count++;
    byRegister[registerName].amount += t.total_amount;
  });

  return {
    date,
    totalSales,
    totalTransactions,
    averageTransaction: totalTransactions > 0 ? totalSales / totalTransactions : 0,
    byPaymentMethod,
    byRegister,
  };
}

export async function getSessionSummary(sessionId: string) {
  const session = await getSessionById(sessionId);
  if (!session) throw new Error('Session not found');

  const transactions = session.transactions || [];
  const completedSales = transactions.filter((t: any) => t.status === 'COMPLETED');
  const refunds = transactions.filter((t: any) => t.status === 'REFUNDED');

  return {
    session: {
      id: session.id,
      register: session.register,
      user: session.user,
      openedAt: session.created_at,
      closedAt: session.closed_at,
      status: session.status,
    },
    opening_balance: session.opening_balance,
    cash_sales: session.cash_sales,
    card_sales: session.card_sales,
    mobile_sales: session.mobile_sales,
    refunds: session.refunds,
    expected_cash: session.opening_balance + session.cash_sales - session.refunds,
    closing_balance: session.closing_balance,
    cash_difference: session.cash_difference,
    transaction_count: completedSales.length,
    refund_count: refunds.length,
  };
}
