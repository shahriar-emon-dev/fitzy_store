// Marketing Service - Supabase Implementation
// Business logic for coupons, promotions, and abandoned cart recovery
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type DiscountType = 'PERCENTAGE' | 'FIXED' | 'FREE_SHIPPING' | 'BOGO';
export type CouponStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'EXHAUSTED';

export interface CouponFilters {
  search?: string;
  status?: CouponStatus;
  type?: DiscountType;
  page?: number;
  limit?: number;
}

// ==================== Coupons ====================

export async function getCoupons(filters: CouponFilters = {}) {
  const { search, status, type, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('coupons')
    .select('*', { count: 'exact' });

  if (search) {
    query = query.or(`code.ilike.%${search}%,description.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  if (type) query = query.eq('discount_type', type);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function getCouponById(couponId: string) {
  const { data, error } = await supabaseAdmin
    .from('coupons')
    .select(`
      *,
      usage:coupon_usage(count)
    `)
    .eq('id', couponId)
    .single();

  if (error) throw error;
  return data;
}

export async function getCouponByCode(code: string) {
  const { data, error } = await supabaseAdmin
    .from('coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createCoupon(data: {
  code: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usageLimitPerCustomer?: number;
  startsAt?: string;
  expiresAt?: string;
  applicableProductIds?: string[];
  applicableCategoryIds?: string[];
  excludedProductIds?: string[];
}) {
  const { data: coupon, error } = await supabaseAdmin
    .from('coupons')
    .insert({
      code: data.code.toUpperCase(),
      description: data.description,
      discount_type: data.discountType,
      discount_value: data.discountValue,
      min_purchase_amount: data.minPurchaseAmount,
      max_discount_amount: data.maxDiscountAmount,
      usage_limit: data.usageLimit,
      usage_limit_per_customer: data.usageLimitPerCustomer,
      starts_at: data.startsAt,
      expires_at: data.expiresAt,
      applicable_product_ids: data.applicableProductIds,
      applicable_category_ids: data.applicableCategoryIds,
      excluded_product_ids: data.excludedProductIds,
      status: 'ACTIVE',
      times_used: 0,
    })
    .select()
    .single();

  if (error) throw error;
  return coupon;
}

export async function updateCoupon(
  couponId: string,
  data: Partial<Parameters<typeof createCoupon>[0]> & { status?: CouponStatus }
) {
  const updateData: any = {};
  
  if (data.code) updateData.code = data.code.toUpperCase();
  if (data.description !== undefined) updateData.description = data.description;
  if (data.discountType) updateData.discount_type = data.discountType;
  if (data.discountValue !== undefined) updateData.discount_value = data.discountValue;
  if (data.minPurchaseAmount !== undefined) updateData.min_purchase_amount = data.minPurchaseAmount;
  if (data.maxDiscountAmount !== undefined) updateData.max_discount_amount = data.maxDiscountAmount;
  if (data.usageLimit !== undefined) updateData.usage_limit = data.usageLimit;
  if (data.usageLimitPerCustomer !== undefined) updateData.usage_limit_per_customer = data.usageLimitPerCustomer;
  if (data.startsAt !== undefined) updateData.starts_at = data.startsAt;
  if (data.expiresAt !== undefined) updateData.expires_at = data.expiresAt;
  if (data.status) updateData.status = data.status;

  const { data: coupon, error } = await supabaseAdmin
    .from('coupons')
    .update(updateData)
    .eq('id', couponId)
    .select()
    .single();

  if (error) throw error;
  return coupon;
}

export async function deleteCoupon(couponId: string) {
  const { error } = await supabaseAdmin
    .from('coupons')
    .delete()
    .eq('id', couponId);

  if (error) throw error;
}

export async function validateCoupon(
  code: string,
  customerId?: string,
  cartTotal?: number,
  productIds?: string[]
): Promise<{ valid: boolean; error?: string; discount?: number }> {
  const coupon = await getCouponByCode(code);

  if (!coupon) {
    return { valid: false, error: 'Invalid coupon code' };
  }

  // Check status
  if (coupon.status !== 'ACTIVE') {
    return { valid: false, error: 'Coupon is not active' };
  }

  // Check dates
  const now = new Date();
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return { valid: false, error: 'Coupon is not yet active' };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return { valid: false, error: 'Coupon has expired' };
  }

  // Check usage limit
  if (coupon.usage_limit && coupon.times_used >= coupon.usage_limit) {
    return { valid: false, error: 'Coupon usage limit reached' };
  }

  // Check per-customer limit
  if (customerId && coupon.usage_limit_per_customer) {
    const { count } = await supabaseAdmin
      .from('coupon_usage')
      .select('*', { count: 'exact', head: true })
      .eq('coupon_id', coupon.id)
      .eq('customer_id', customerId);

    if (count && count >= coupon.usage_limit_per_customer) {
      return { valid: false, error: 'You have already used this coupon' };
    }
  }

  // Check minimum purchase
  if (cartTotal && coupon.min_purchase_amount && cartTotal < coupon.min_purchase_amount) {
    return { valid: false, error: `Minimum purchase of ৳${coupon.min_purchase_amount} required` };
  }

  // Check product restrictions
  if (coupon.applicable_product_ids?.length > 0 && productIds) {
    const hasApplicableProduct = productIds.some(id => 
      coupon.applicable_product_ids.includes(id)
    );
    if (!hasApplicableProduct) {
      return { valid: false, error: 'Coupon not applicable to products in cart' };
    }
  }

  // Calculate discount
  let discount = 0;
  if (cartTotal) {
    if (coupon.discount_type === 'PERCENTAGE') {
      discount = (cartTotal * coupon.discount_value) / 100;
    } else if (coupon.discount_type === 'FIXED') {
      discount = coupon.discount_value;
    }

    // Apply max discount cap
    if (coupon.max_discount_amount && discount > coupon.max_discount_amount) {
      discount = coupon.max_discount_amount;
    }
  }

  return { valid: true, discount };
}

export async function recordCouponUsage(
  couponId: string,
  orderId: string,
  customerId: string,
  discountAmount: number
) {
  // Record usage
  await supabaseAdmin
    .from('coupon_usage')
    .insert({
      coupon_id: couponId,
      order_id: orderId,
      customer_id: customerId,
      discount_amount: discountAmount,
    });

  // Increment times_used
  await supabaseAdmin.rpc('increment_coupon_usage', { coupon_id: couponId });
}

// ==================== Abandoned Carts ====================

export interface AbandonedCartFilters {
  status?: 'PENDING' | 'NOTIFIED' | 'RECOVERED' | 'EXPIRED';
  minValue?: number;
  daysOld?: number;
  page?: number;
  limit?: number;
}

export async function getAbandonedCarts(filters: AbandonedCartFilters = {}) {
  const { status, minValue, daysOld, page = 1, limit = 20 } = filters;

  // Get carts abandoned for at least 1 hour by default
  const cutoffDate = new Date();
  cutoffDate.setHours(cutoffDate.getHours() - 1);

  let query = supabaseAdmin
    .from('carts')
    .select(`
      *,
      customer:customers(id, name, phone, email),
      items:cart_items(
        *,
        product:products(id, name, sku, images),
        variant:product_variants(id, name, sku)
      )
    `, { count: 'exact' })
    .lt('updated_at', cutoffDate.toISOString())
    .is('order_id', null);

  if (status) query = query.eq('recovery_status', status);
  if (minValue) query = query.gte('total_amount', minValue);
  if (daysOld) {
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - daysOld);
    query = query.gte('updated_at', fromDate.toISOString());
  }

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('updated_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function markCartAsNotified(cartId: string) {
  await supabaseAdmin
    .from('carts')
    .update({
      recovery_status: 'NOTIFIED',
      recovery_notified_at: new Date().toISOString(),
    })
    .eq('id', cartId);
}

export async function markCartAsRecovered(cartId: string, orderId: string) {
  await supabaseAdmin
    .from('carts')
    .update({
      recovery_status: 'RECOVERED',
      order_id: orderId,
    })
    .eq('id', cartId);
}

export async function getAbandonedCartStats() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Total abandoned value
  const { data: abandonedCarts } = await supabaseAdmin
    .from('carts')
    .select('total_amount, recovery_status')
    .is('order_id', null)
    .gte('created_at', thirtyDaysAgo.toISOString());

  const totalAbandoned = abandonedCarts?.length || 0;
  const totalValue = (abandonedCarts || []).reduce((sum: number, c: { total_amount: number | null }) => sum + (c.total_amount || 0), 0);
  const recovered = (abandonedCarts || []).filter((c: { recovery_status: string | null }) => c.recovery_status === 'RECOVERED').length;
  const recoveryRate = totalAbandoned > 0 ? (recovered / totalAbandoned) * 100 : 0;

  return {
    totalAbandoned,
    totalValue,
    recovered,
    recoveryRate: Math.round(recoveryRate * 100) / 100,
  };
}

// ==================== Flash Sales ====================

export interface FlashSaleFilters {
  status?: 'SCHEDULED' | 'ACTIVE' | 'ENDED';
  page?: number;
  limit?: number;
}

export async function getFlashSales(filters: FlashSaleFilters = {}) {
  const { status, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('flash_sales')
    .select(`
      *,
      products:flash_sale_products(
        *,
        product:products(id, name, sku, images, price)
      )
    `, { count: 'exact' });

  if (status === 'SCHEDULED') {
    query = query.gt('starts_at', new Date().toISOString());
  } else if (status === 'ACTIVE') {
    query = query
      .lte('starts_at', new Date().toISOString())
      .gte('ends_at', new Date().toISOString());
  } else if (status === 'ENDED') {
    query = query.lt('ends_at', new Date().toISOString());
  }

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('starts_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function createFlashSale(data: {
  name: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  products: Array<{
    productId: string;
    salePrice: number;
    stockLimit?: number;
  }>;
}) {
  // Create flash sale
  const { data: flashSale, error: saleError } = await supabaseAdmin
    .from('flash_sales')
    .insert({
      name: data.name,
      description: data.description,
      starts_at: data.startsAt,
      ends_at: data.endsAt,
      is_active: true,
    })
    .select()
    .single();

  if (saleError) throw saleError;

  // Add products
  if (data.products.length > 0) {
    const productInserts = data.products.map(p => ({
      flash_sale_id: flashSale.id,
      product_id: p.productId,
      sale_price: p.salePrice,
      stock_limit: p.stockLimit,
      sold_count: 0,
    }));

    await supabaseAdmin.from('flash_sale_products').insert(productInserts);
  }

  return flashSale;
}

export async function updateFlashSale(
  flashSaleId: string,
  data: {
    name?: string;
    description?: string;
    startsAt?: string;
    endsAt?: string;
    isActive?: boolean;
  }
) {
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.startsAt) updateData.starts_at = data.startsAt;
  if (data.endsAt) updateData.ends_at = data.endsAt;
  if (data.isActive !== undefined) updateData.is_active = data.isActive;

  const { data: flashSale, error } = await supabaseAdmin
    .from('flash_sales')
    .update(updateData)
    .eq('id', flashSaleId)
    .select()
    .single();

  if (error) throw error;
  return flashSale;
}

// ==================== Promotions / Banners ====================

export async function getActiveBanners(placement?: string) {
  const now = new Date().toISOString();

  let query = supabaseAdmin
    .from('banners')
    .select('*')
    .eq('is_active', true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gte.${now}`)
    .order('sort_order', { ascending: true });

  if (placement) {
    query = query.eq('placement', placement);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createBanner(data: {
  title: string;
  imageUrl: string;
  linkUrl?: string;
  placement: string;
  sortOrder?: number;
  startsAt?: string;
  endsAt?: string;
}) {
  const { data: banner, error } = await supabaseAdmin
    .from('banners')
    .insert({
      title: data.title,
      image_url: data.imageUrl,
      link_url: data.linkUrl,
      placement: data.placement,
      sort_order: data.sortOrder || 0,
      starts_at: data.startsAt,
      ends_at: data.endsAt,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return banner;
}

// ==================== Marketing Metrics ====================

export async function getMarketingMetrics() {
  // Active coupons
  const { count: activeCoupons } = await supabaseAdmin
    .from('coupons')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ACTIVE');

  // Total coupon redemptions (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { count: redemptions } = await supabaseAdmin
    .from('coupon_usage')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', thirtyDaysAgo.toISOString());

  // Total discount given
  const { data: discountData } = await supabaseAdmin
    .from('coupon_usage')
    .select('discount_amount')
    .gte('created_at', thirtyDaysAgo.toISOString());

  const totalDiscount = (discountData || []).reduce((sum: number, d: { discount_amount: number }) => sum + d.discount_amount, 0);

  // Abandoned cart stats
  const abandonedStats = await getAbandonedCartStats();

  return {
    activeCoupons: activeCoupons || 0,
    redemptions: redemptions || 0,
    totalDiscount,
    abandonedCarts: abandonedStats,
  };
}
