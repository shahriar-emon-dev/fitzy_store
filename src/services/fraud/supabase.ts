// Fraud Service - Supabase Implementation
// Business logic for fraud detection, blacklist management, and order review
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type BlacklistType = 'PHONE' | 'EMAIL' | 'IP' | 'ADDRESS' | 'DEVICE';
export type FraudAction = 'BLOCK' | 'REVIEW' | 'FLAG' | 'ALLOW';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface BlacklistFilters {
  search?: string;
  type?: BlacklistType;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

// ==================== Blacklist Management ====================

export async function getBlacklistEntries(filters: BlacklistFilters = {}) {
  const { search, type, isActive, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('blacklist')
    .select(`
      *,
      created_by_user:users(id, name)
    `, { count: 'exact' });

  if (search) {
    query = query.or(`value.ilike.%${search}%,reason.ilike.%${search}%`);
  }
  if (type) query = query.eq('type', type);
  if (isActive !== undefined) query = query.eq('is_active', isActive);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function addToBlacklist(data: {
  type: BlacklistType;
  value: string;
  reason: string;
  createdById?: string;
  expiresAt?: string;
}) {
  const { data: entry, error } = await supabaseAdmin
    .from('blacklist')
    .insert({
      type: data.type,
      value: data.value.toLowerCase().trim(),
      reason: data.reason,
      created_by: data.createdById,
      expires_at: data.expiresAt,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return entry;
}

export async function removeFromBlacklist(entryId: string) {
  const { error } = await supabaseAdmin
    .from('blacklist')
    .update({ is_active: false })
    .eq('id', entryId);

  if (error) throw error;
}

export async function checkBlacklist(
  phone?: string,
  email?: string,
  ip?: string,
  address?: string
): Promise<{ blocked: boolean; reasons: string[] }> {
  const checks: Array<{ type: BlacklistType; value: string }> = [];

  if (phone) checks.push({ type: 'PHONE', value: phone.toLowerCase() });
  if (email) checks.push({ type: 'EMAIL', value: email.toLowerCase() });
  if (ip) checks.push({ type: 'IP', value: ip });
  if (address) checks.push({ type: 'ADDRESS', value: address.toLowerCase() });

  const reasons: string[] = [];

  for (const check of checks) {
    const { data } = await supabaseAdmin
      .from('blacklist')
      .select('reason')
      .eq('type', check.type)
      .eq('value', check.value)
      .eq('is_active', true)
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .limit(1);

    if (data && data.length > 0) {
      reasons.push(`${check.type}: ${data[0].reason}`);
    }
  }

  return {
    blocked: reasons.length > 0,
    reasons,
  };
}

// ==================== Fraud Rules ====================

export async function getFraudRules() {
  const { data, error } = await supabaseAdmin
    .from('fraud_rules')
    .select('*')
    .order('priority', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createFraudRule(data: {
  name: string;
  description?: string;
  condition: any; // JSON condition object
  action: FraudAction;
  priority?: number;
}) {
  const { data: rule, error } = await supabaseAdmin
    .from('fraud_rules')
    .insert({
      name: data.name,
      description: data.description,
      condition: data.condition,
      action: data.action,
      priority: data.priority || 0,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return rule;
}

export async function updateFraudRule(
  ruleId: string,
  data: {
    name?: string;
    description?: string;
    condition?: any;
    action?: FraudAction;
    priority?: number;
    isActive?: boolean;
  }
) {
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.condition) updateData.condition = data.condition;
  if (data.action) updateData.action = data.action;
  if (data.priority !== undefined) updateData.priority = data.priority;
  if (data.isActive !== undefined) updateData.is_active = data.isActive;

  const { data: rule, error } = await supabaseAdmin
    .from('fraud_rules')
    .update(updateData)
    .eq('id', ruleId)
    .select()
    .single();

  if (error) throw error;
  return rule;
}

export async function deleteFraudRule(ruleId: string) {
  const { error } = await supabaseAdmin
    .from('fraud_rules')
    .delete()
    .eq('id', ruleId);

  if (error) throw error;
}

// ==================== Order Risk Assessment ====================

export interface OrderRiskFactors {
  customerId?: string;
  phone: string;
  email?: string;
  ip?: string;
  shippingAddress: string;
  orderTotal: number;
  isFirstOrder: boolean;
  paymentMethod: string;
}

export async function assessOrderRisk(factors: OrderRiskFactors): Promise<{
  riskLevel: RiskLevel;
  score: number;
  flags: string[];
  action: FraudAction;
}> {
  const flags: string[] = [];
  let score = 0;

  // Check blacklist
  const blacklistCheck = await checkBlacklist(
    factors.phone,
    factors.email,
    factors.ip,
    factors.shippingAddress
  );

  if (blacklistCheck.blocked) {
    return {
      riskLevel: 'CRITICAL',
      score: 100,
      flags: blacklistCheck.reasons,
      action: 'BLOCK',
    };
  }

  // Get customer history if exists
  if (factors.customerId) {
    const { data: customer } = await supabaseAdmin
      .from('customers')
      .select('risk_level, total_orders, total_cancelled, total_returned')
      .eq('id', factors.customerId)
      .single();

    if (customer) {
      // High cancellation rate
      if (customer.total_orders > 0) {
        const cancelRate = customer.total_cancelled / customer.total_orders;
        if (cancelRate > 0.5) {
          score += 30;
          flags.push('High cancellation rate');
        }
      }

      // Existing high-risk customer
      if (customer.risk_level === 'HIGH') {
        score += 25;
        flags.push('Previously flagged as high risk');
      }
    }
  }

  // First order - slightly higher scrutiny
  if (factors.isFirstOrder) {
    score += 5;
    flags.push('First order from customer');
  }

  // High value COD order
  if (factors.paymentMethod === 'COD' && factors.orderTotal > 10000) {
    score += 20;
    flags.push('High value COD order');
  }

  // Very high value order
  if (factors.orderTotal > 50000) {
    score += 15;
    flags.push('Very high order value');
  }

  // Check fraud rules
  const rules = await getFraudRules();
  for (const rule of (rules || []).filter((r: { is_active: boolean }) => r.is_active)) {
    const matches = evaluateFraudRule(rule.condition, factors);
    if (matches) {
      score += 20;
      flags.push(`Rule: ${rule.name}`);
    }
  }

  // Determine risk level and action
  let riskLevel: RiskLevel;
  let action: FraudAction;

  if (score >= 70) {
    riskLevel = 'CRITICAL';
    action = 'BLOCK';
  } else if (score >= 50) {
    riskLevel = 'HIGH';
    action = 'REVIEW';
  } else if (score >= 25) {
    riskLevel = 'MEDIUM';
    action = 'FLAG';
  } else {
    riskLevel = 'LOW';
    action = 'ALLOW';
  }

  return { riskLevel, score, flags, action };
}

function evaluateFraudRule(condition: any, factors: OrderRiskFactors): boolean {
  // Simple rule evaluation - can be expanded
  if (!condition) return false;

  try {
    if (condition.type === 'order_total_above') {
      return factors.orderTotal > condition.value;
    }
    if (condition.type === 'payment_method') {
      return factors.paymentMethod === condition.value;
    }
    if (condition.type === 'first_order_above') {
      return factors.isFirstOrder && factors.orderTotal > condition.value;
    }
    // Add more rule types as needed
  } catch {
    return false;
  }

  return false;
}

// ==================== Review Queue ====================

export interface ReviewQueueFilters {
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  riskLevel?: RiskLevel;
  page?: number;
  limit?: number;
}

export async function getReviewQueue(filters: ReviewQueueFilters = {}) {
  const { status, riskLevel, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('fraud_review_queue')
    .select(`
      *,
      order:orders(
        id, order_number, total_amount, status,
        customer:customers(id, name, phone, email, risk_level)
      ),
      reviewed_by_user:users(id, name)
    `, { count: 'exact' });

  if (status) query = query.eq('status', status);
  if (riskLevel) query = query.eq('risk_level', riskLevel);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function addToReviewQueue(
  orderId: string,
  riskLevel: RiskLevel,
  score: number,
  flags: string[]
) {
  const { data, error } = await supabaseAdmin
    .from('fraud_review_queue')
    .insert({
      order_id: orderId,
      risk_level: riskLevel,
      risk_score: score,
      flags,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function approveReviewItem(reviewId: string, reviewerId: string, notes?: string) {
  const { data: review, error } = await supabaseAdmin
    .from('fraud_review_queue')
    .update({
      status: 'APPROVED',
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
      notes,
    })
    .eq('id', reviewId)
    .select('order_id')
    .single();

  if (error) throw error;

  // Update order status if it was held
  await supabaseAdmin
    .from('orders')
    .update({ status: 'PENDING' })
    .eq('id', review.order_id)
    .eq('status', 'FRAUD_REVIEW');

  return review;
}

export async function rejectReviewItem(
  reviewId: string,
  reviewerId: string,
  reason: string,
  addToBlacklistData?: { type: BlacklistType; value: string }
) {
  const { data: review, error } = await supabaseAdmin
    .from('fraud_review_queue')
    .update({
      status: 'REJECTED',
      reviewed_by: reviewerId,
      reviewed_at: new Date().toISOString(),
      notes: reason,
    })
    .eq('id', reviewId)
    .select('order_id')
    .single();

  if (error) throw error;

  // Cancel the order
  await supabaseAdmin
    .from('orders')
    .update({
      status: 'CANCELLED',
      cancellation_reason: `Fraud review: ${reason}`,
    })
    .eq('id', review.order_id);

  // Optionally add to blacklist
  if (addToBlacklistData) {
    await addToBlacklist({
      type: addToBlacklistData.type,
      value: addToBlacklistData.value,
      reason: `Fraud review rejection: ${reason}`,
      createdById: reviewerId,
    });
  }

  return review;
}

// ==================== Customer Risk Management ====================

export async function updateCustomerRiskLevel(customerId: string, riskLevel: RiskLevel) {
  const { error } = await supabaseAdmin
    .from('customers')
    .update({ risk_level: riskLevel })
    .eq('id', customerId);

  if (error) throw error;
}

export async function getHighRiskCustomers(page: number = 1, limit: number = 20) {
  const { from, to } = buildPaginationRange(page, limit);

  const { data, error, count } = await supabaseAdmin
    .from('customers')
    .select(`
      *,
      orders:orders(count)
    `, { count: 'exact' })
    .in('risk_level', ['HIGH', 'CRITICAL'])
    .order('risk_level', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return createPaginatedResponse(data || [], count || 0, page, limit);
}

// ==================== Fraud Analytics ====================

export async function getFraudStats(dateFrom?: string, dateTo?: string) {
  const now = new Date();
  const startDate = dateFrom || new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endDate = dateTo || now.toISOString();

  // Orders blocked
  const { count: blockedCount } = await supabaseAdmin
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'CANCELLED')
    .ilike('cancellation_reason', '%fraud%')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  // Review queue stats
  const { data: reviewData } = await supabaseAdmin
    .from('fraud_review_queue')
    .select('status, risk_level')
    .gte('created_at', startDate)
    .lte('created_at', endDate);

  const reviewStats = {
    total: reviewData?.length || 0,
    pending: (reviewData || []).filter((r: { status: string }) => r.status === 'PENDING').length,
    approved: (reviewData || []).filter((r: { status: string }) => r.status === 'APPROVED').length,
    rejected: (reviewData || []).filter((r: { status: string }) => r.status === 'REJECTED').length,
  };

  // Blacklist entries
  const { count: blacklistCount } = await supabaseAdmin
    .from('blacklist')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  return {
    period: { startDate, endDate },
    blockedOrders: blockedCount || 0,
    reviewQueue: reviewStats,
    activeBlacklistEntries: blacklistCount || 0,
  };
}
