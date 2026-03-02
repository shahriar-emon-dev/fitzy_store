// Cart Service - Business logic for shopping cart
import { prisma } from '@/lib/prisma';
import type { Cart, CartItem } from '@/types';

export async function getCart(cartId: string): Promise<Cart | null> {
  const cart = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { take: 1 },
                },
              },
              stockItems: true,
            },
          },
        },
      },
    },
  });

  if (!cart) return null;

  return transformCart(cart);
}

export async function getCartBySession(sessionId: string): Promise<Cart | null> {
  const cart = await prisma.cart.findFirst({
    where: { sessionId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { take: 1 },
                },
              },
              stockItems: true,
            },
          },
        },
      },
    },
  });

  if (!cart) return null;

  return transformCart(cart);
}

export async function getCartByCustomer(customerId: string): Promise<Cart | null> {
  const cart = await prisma.cart.findFirst({
    where: { customerId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { take: 1 },
                },
              },
              stockItems: true,
            },
          },
        },
      },
    },
  });

  if (!cart) return null;

  return transformCart(cart);
}

export async function createCart(data: {
  sessionId?: string;
  customerId?: string;
}): Promise<Cart> {
  const cart = await prisma.cart.create({
    data: {
      sessionId: data.sessionId,
      customerId: data.customerId,
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { take: 1 },
                },
              },
              stockItems: true,
            },
          },
        },
      },
    },
  });

  return transformCart(cart);
}

export async function addToCart(
  cartId: string,
  variantId: string,
  quantity: number
): Promise<Cart> {
  // Check if item already in cart
  const existingItem = await prisma.cartItem.findUnique({
    where: {
      cartId_variantId: { cartId, variantId },
    },
  });

  if (existingItem) {
    // Update quantity
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: existingItem.quantity + quantity },
    });
  } else {
    // Add new item
    await prisma.cartItem.create({
      data: {
        cartId,
        variantId,
        quantity,
      },
    });
  }

  const cart = await getCart(cartId);
  return cart!;
}

export async function updateCartItem(
  cartId: string,
  variantId: string,
  quantity: number
): Promise<Cart> {
  if (quantity <= 0) {
    await prisma.cartItem.delete({
      where: {
        cartId_variantId: { cartId, variantId },
      },
    });
  } else {
    await prisma.cartItem.update({
      where: {
        cartId_variantId: { cartId, variantId },
      },
      data: { quantity },
    });
  }

  const cart = await getCart(cartId);
  return cart!;
}

export async function removeFromCart(cartId: string, variantId: string): Promise<Cart> {
  await prisma.cartItem.delete({
    where: {
      cartId_variantId: { cartId, variantId },
    },
  });

  const cart = await getCart(cartId);
  return cart!;
}

export async function clearCart(cartId: string): Promise<void> {
  await prisma.cartItem.deleteMany({
    where: { cartId },
  });
}

export async function applyCoupon(cartId: string, couponCode: string): Promise<Cart> {
  await prisma.cart.update({
    where: { id: cartId },
    data: { couponCode },
  });

  const cart = await getCart(cartId);
  return cart!;
}

export async function removeCoupon(cartId: string): Promise<Cart> {
  await prisma.cart.update({
    where: { id: cartId },
    data: { couponCode: null },
  });

  const cart = await getCart(cartId);
  return cart!;
}

export async function mergeCart(
  sessionCartId: string,
  customerCartId: string
): Promise<Cart> {
  // Get session cart items
  const sessionCart = await prisma.cart.findUnique({
    where: { id: sessionCartId },
    include: { items: true },
  });

  if (sessionCart && sessionCart.items.length > 0) {
    // Add items to customer cart
    for (const item of sessionCart.items) {
      const existingItem = await prisma.cartItem.findUnique({
        where: {
          cartId_variantId: { cartId: customerCartId, variantId: item.variantId },
        },
      });

      if (existingItem) {
        await prisma.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: existingItem.quantity + item.quantity },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: customerCartId,
            variantId: item.variantId,
            quantity: item.quantity,
          },
        });
      }
    }

    // Delete session cart
    await prisma.cart.delete({
      where: { id: sessionCartId },
    });
  }

  const cart = await getCart(customerCartId);
  return cart!;
}

// ==================== Helper Functions ====================

function transformCart(cart: any): Cart {
  const items: CartItem[] = cart.items.map((item: any) => {
    const variant = item.variant;
    const product = variant.product;
    const stock = variant.stockItems.reduce((sum: number, s: any) => sum + s.quantity, 0);

    return {
      id: item.id,
      variantId: item.variantId,
      variant: {
        ...variant,
        costPrice: Number(variant.costPrice),
        sellingPrice: Number(variant.sellingPrice),
        compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : undefined,
        stock,
      },
      product: {
        ...product,
        costPrice: Number(product.costPrice),
        sellingPrice: Number(product.sellingPrice),
      },
      quantity: item.quantity,
      unitPrice: Number(variant.sellingPrice),
      total: Number(variant.sellingPrice) * item.quantity,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);

  return {
    id: cart.id,
    customerId: cart.customerId,
    items,
    couponCode: cart.couponCode,
    subtotal,
    discount: 0, // Calculated separately with coupon
    total: subtotal,
  };
}
