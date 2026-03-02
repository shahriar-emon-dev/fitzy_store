// Cart API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

async function getOrCreateCart(sessionId: string | null, customerId: string | null) {
  let cart = null;

  // If customer ID, try to find customer cart
  if (customerId) {
    cart = await prisma.cart.findFirst({
      where: { customerId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: { take: 1 } },
                },
                stockItems: true,
              },
            },
          },
        },
      },
    });
  }

  // If session ID, try to find session cart
  if (!cart && sessionId) {
    cart = await prisma.cart.findFirst({
      where: { sessionId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: { take: 1 } },
                },
                stockItems: true,
              },
            },
          },
        },
      },
    });
  }

  // Create new cart if not found
  if (!cart) {
    const newSessionId = sessionId || uuidv4();
    cart = await prisma.cart.create({
      data: {
        sessionId: newSessionId,
        customerId,
      },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  include: { images: { take: 1 } },
                },
                stockItems: true,
              },
            },
          },
        },
      },
    });

    // Set session cookie if new session
    if (!sessionId) {
      const cookieStore = await cookies();
      cookieStore.set('cart_session', newSessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }
  }

  return cart;
}

function transformCart(cart: any) {
  const items = cart.items.map((item: any) => {
    const variant = item.variant;
    const stock = variant.stockItems.reduce((sum: number, s: any) => sum + s.quantity, 0);

    return {
      id: item.id,
      variantId: item.variantId,
      productId: variant.productId,
      productName: variant.product.name,
      productSlug: variant.product.slug,
      variantName: variant.name,
      sku: variant.sku,
      image: variant.product.images[0]?.url,
      unitPrice: Number(variant.sellingPrice),
      compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : null,
      quantity: item.quantity,
      total: Number(variant.sellingPrice) * item.quantity,
      stock,
      inStock: stock > 0,
    };
  });

  const subtotal = items.reduce((sum: number, item: any) => sum + item.total, 0);

  return {
    id: cart.id,
    items,
    itemCount: items.reduce((sum: number, item: any) => sum + item.quantity, 0),
    couponCode: cart.couponCode,
    subtotal,
    discount: 0, // Calculated with coupon
    total: subtotal,
  };
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('cart_session')?.value || null;
    // TODO: Get customerId from auth session
    const customerId = null;

    const cart = await getOrCreateCart(sessionId, customerId);
    const transformedCart = transformCart(cart);

    return NextResponse.json({
      success: true,
      data: transformedCart,
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch cart' } },
      { status: 500 }
    );
  }
}
