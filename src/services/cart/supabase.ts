// Cart Service - Supabase Implementation
// Business logic for cart management using Supabase
import { supabaseAdmin } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type Cart = Database['public']['Tables']['carts']['Row'];
type CartItem = Database['public']['Tables']['cart_items']['Row'];

export interface CartWithItems extends Cart {
  items: (CartItem & {
    variant?: Database['public']['Tables']['product_variants']['Row'] & {
      product?: Database['public']['Tables']['products']['Row'] & {
        images?: Database['public']['Tables']['product_images']['Row'][];
      };
    };
  })[];
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
}

// Default shipping rates
const SHIPPING_RATES = {
  INSIDE_DHAKA: 60,
  OUTSIDE_DHAKA: 120,
  EXPRESS: 150,
};

// ==================== Cart CRUD ====================

export async function getCartById(cartId: string): Promise<CartWithItems | null> {
  const { data, error } = await supabaseAdmin
    .from('carts')
    .select(`
      *,
      items:cart_items(
        *,
        variant:product_variants(
          *,
          product:products(
            *,
            images:product_images(*)
          )
        )
      )
    `)
    .eq('id', cartId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getCartByCustomerId(customerId: string): Promise<CartWithItems | null> {
  const { data, error } = await supabaseAdmin
    .from('carts')
    .select(`
      *,
      items:cart_items(
        *,
        variant:product_variants(
          *,
          product:products(
            *,
            images:product_images(*)
          )
        )
      )
    `)
    .eq('customer_id', customerId)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getCartBySessionId(sessionId: string): Promise<CartWithItems | null> {
  const { data, error } = await supabaseAdmin
    .from('carts')
    .select(`
      *,
      items:cart_items(
        *,
        variant:product_variants(
          *,
          product:products(
            *,
            images:product_images(*)
          )
        )
      )
    `)
    .eq('session_id', sessionId)
    .is('customer_id', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getOrCreateCart(
  customerId?: string,
  sessionId?: string
): Promise<CartWithItems> {
  // Try to find existing cart
  let cart: CartWithItems | null = null;

  if (customerId) {
    cart = await getCartByCustomerId(customerId);
  } else if (sessionId) {
    cart = await getCartBySessionId(sessionId);
  }

  if (cart) return cart;

  // Create new cart
  const { data: newCart, error } = await supabaseAdmin
    .from('carts')
    .insert({
      customer_id: customerId,
      session_id: sessionId,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    ...newCart,
    items: [],
  };
}

export async function addItemToCart(
  cartId: string,
  variantId: string,
  quantity: number = 1
): Promise<CartWithItems> {
  // Check if item already exists in cart
  const { data: existingItem } = await supabaseAdmin
    .from('cart_items')
    .select('*')
    .eq('cart_id', cartId)
    .eq('variant_id', variantId)
    .single();

  if (existingItem) {
    // Update quantity
    const { error } = await supabaseAdmin
      .from('cart_items')
      .update({ quantity: existingItem.quantity + quantity })
      .eq('id', existingItem.id);

    if (error) throw error;
  } else {
    // Add new item
    const { error } = await supabaseAdmin
      .from('cart_items')
      .insert({
        cart_id: cartId,
        variant_id: variantId,
        quantity,
      });

    if (error) throw error;
  }

  // Update cart timestamp
  await supabaseAdmin
    .from('carts')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', cartId);

  return getCartById(cartId) as Promise<CartWithItems>;
}

export async function updateCartItemQuantity(
  cartId: string,
  itemId: string,
  quantity: number
): Promise<CartWithItems> {
  if (quantity <= 0) {
    return removeItemFromCart(cartId, itemId);
  }

  const { error } = await supabaseAdmin
    .from('cart_items')
    .update({ quantity })
    .eq('id', itemId)
    .eq('cart_id', cartId);

  if (error) throw error;

  return getCartById(cartId) as Promise<CartWithItems>;
}

export async function removeItemFromCart(
  cartId: string,
  itemId: string
): Promise<CartWithItems> {
  const { error } = await supabaseAdmin
    .from('cart_items')
    .delete()
    .eq('id', itemId)
    .eq('cart_id', cartId);

  if (error) throw error;

  return getCartById(cartId) as Promise<CartWithItems>;
}

export async function clearCart(cartId: string): Promise<CartWithItems> {
  const { error } = await supabaseAdmin
    .from('cart_items')
    .delete()
    .eq('cart_id', cartId);

  if (error) throw error;

  // Also clear coupon
  await supabaseAdmin
    .from('carts')
    .update({ coupon_code: null })
    .eq('id', cartId);

  return getCartById(cartId) as Promise<CartWithItems>;
}

export async function applyCouponToCart(
  cartId: string,
  couponCode: string
): Promise<{ success: boolean; message: string; discount?: number }> {
  // Validate coupon
  const now = new Date().toISOString();
  const { data: coupon, error } = await supabaseAdmin
    .from('coupons')
    .select('*')
    .eq('code', couponCode.toUpperCase())
    .eq('is_active', true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`expires_at.is.null,expires_at.gte.${now}`)
    .single();

  if (error || !coupon) {
    return { success: false, message: 'Invalid or expired coupon code' };
  }

  // Check usage limit
  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
    return { success: false, message: 'Coupon usage limit reached' };
  }

  // Get cart to check minimum order amount
  const cart = await getCartById(cartId);
  if (!cart) {
    return { success: false, message: 'Cart not found' };
  }

  const cartSummary = calculateCartSummary(cart);

  if (coupon.min_order_amount && cartSummary.subtotal < Number(coupon.min_order_amount)) {
    return { 
      success: false, 
      message: `Minimum order amount of ৳${coupon.min_order_amount} required` 
    };
  }

  // Apply coupon
  await supabaseAdmin
    .from('carts')
    .update({ coupon_code: couponCode.toUpperCase() })
    .eq('id', cartId);

  // Calculate discount
  let discount = 0;
  if (coupon.type === 'PERCENTAGE') {
    discount = (cartSummary.subtotal * Number(coupon.value)) / 100;
    if (coupon.max_discount) {
      discount = Math.min(discount, Number(coupon.max_discount));
    }
  } else {
    discount = Number(coupon.value);
  }

  return { 
    success: true, 
    message: 'Coupon applied successfully',
    discount,
  };
}

export async function removeCouponFromCart(cartId: string): Promise<void> {
  await supabaseAdmin
    .from('carts')
    .update({ coupon_code: null })
    .eq('id', cartId);
}

export async function mergeGuestCartToCustomer(
  sessionId: string,
  customerId: string
): Promise<CartWithItems> {
  const guestCart = await getCartBySessionId(sessionId);
  let customerCart = await getCartByCustomerId(customerId);

  if (!guestCart || guestCart.items.length === 0) {
    return customerCart || await getOrCreateCart(customerId);
  }

  if (!customerCart) {
    // Just transfer the cart
    await supabaseAdmin
      .from('carts')
      .update({ 
        customer_id: customerId, 
        session_id: null 
      })
      .eq('id', guestCart.id);

    return getCartById(guestCart.id) as Promise<CartWithItems>;
  }

  // Merge items
  for (const item of guestCart.items) {
    await addItemToCart(customerCart.id, item.variant_id, item.quantity);
  }

  // Delete guest cart
  await supabaseAdmin.from('cart_items').delete().eq('cart_id', guestCart.id);
  await supabaseAdmin.from('carts').delete().eq('id', guestCart.id);

  return getCartById(customerCart.id) as Promise<CartWithItems>;
}

// ==================== Cart Summary Calculation ====================

export function calculateCartSummary(
  cart: CartWithItems,
  shippingZone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS' = 'OUTSIDE_DHAKA'
): CartSummary {
  let itemCount = 0;
  let subtotal = 0;

  cart.items.forEach(item => {
    itemCount += item.quantity;
    const price = Number(item.variant?.selling_price || 0);
    subtotal += price * item.quantity;
  });

  const shippingCost = itemCount > 0 ? SHIPPING_RATES[shippingZone] : 0;
  
  // TODO: Calculate discount from coupon if applied
  const discount = 0;

  return {
    itemCount,
    subtotal,
    shippingCost,
    discount,
    total: subtotal + shippingCost - discount,
  };
}

// ==================== Wishlist ====================

export async function getWishlist(customerId: string) {
  const { data, error } = await supabaseAdmin
    .from('wishlists')
    .select(`
      *,
      items:wishlist_items(
        *,
        variant:product_variants(
          *,
          product:products(
            *,
            images:product_images(*)
          )
        )
      )
    `)
    .eq('customer_id', customerId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;

  if (!data) {
    // Create wishlist
    const { data: newWishlist, error: createError } = await supabaseAdmin
      .from('wishlists')
      .insert({ customer_id: customerId })
      .select()
      .single();

    if (createError) throw createError;
    return { ...newWishlist, items: [] };
  }

  return data;
}

export async function addToWishlist(
  customerId: string,
  variantId: string
): Promise<void> {
  const wishlist = await getWishlist(customerId);

  const { error } = await supabaseAdmin
    .from('wishlist_items')
    .upsert({
      wishlist_id: wishlist.id,
      variant_id: variantId,
    }, {
      onConflict: 'wishlist_id,variant_id',
    });

  if (error) throw error;
}

export async function removeFromWishlist(
  customerId: string,
  variantId: string
): Promise<void> {
  const wishlist = await getWishlist(customerId);

  const { error } = await supabaseAdmin
    .from('wishlist_items')
    .delete()
    .eq('wishlist_id', wishlist.id)
    .eq('variant_id', variantId);

  if (error) throw error;
}

export async function isInWishlist(
  customerId: string,
  variantId: string
): Promise<boolean> {
  const wishlist = await getWishlist(customerId);

  const { data } = await supabaseAdmin
    .from('wishlist_items')
    .select('id')
    .eq('wishlist_id', wishlist.id)
    .eq('variant_id', variantId)
    .single();

  return !!data;
}
