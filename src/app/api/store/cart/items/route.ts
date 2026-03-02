// Cart Items API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import { z } from 'zod';

const addItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { variantId, quantity } = addItemSchema.parse(body);

    const cookieStore = await cookies();
    const sessionId = cookieStore.get('cart_session')?.value;
    
    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'No cart found' } },
        { status: 400 }
      );
    }

    // Get cart
    const cart = await prisma.cart.findFirst({
      where: { sessionId },
    });

    if (!cart) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'Cart not found' } },
        { status: 400 }
      );
    }

    // Check variant exists and has stock
    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: {
        product: true,
        stockItems: true,
      },
    });

    if (!variant || variant.product.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_PRODUCT', message: 'Product not available' } },
        { status: 400 }
      );
    }

    const totalStock = variant.stockItems.reduce((sum, s) => sum + s.quantity, 0);
    if (totalStock < quantity) {
      return NextResponse.json(
        { success: false, error: { code: 'OUT_OF_STOCK', message: 'Not enough stock available' } },
        { status: 400 }
      );
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_variantId: { cartId: cart.id, variantId },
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
          cartId: cart.id,
          variantId,
          quantity,
        },
      });
    }

    // Fetch updated cart
    const updatedCart = await prisma.cart.findUnique({
      where: { id: cart.id },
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

    return NextResponse.json({
      success: true,
      message: 'Item added to cart',
      data: { itemCount: updatedCart?.items.length || 0 },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to add to cart' } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { variantId, quantity } = z.object({
      variantId: z.string().min(1),
      quantity: z.number().int().min(0),
    }).parse(body);

    const cookieStore = await cookies();
    const sessionId = cookieStore.get('cart_session')?.value;
    
    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'No cart found' } },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.findFirst({
      where: { sessionId },
    });

    if (!cart) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'Cart not found' } },
        { status: 400 }
      );
    }

    if (quantity === 0) {
      // Remove item
      await prisma.cartItem.delete({
        where: {
          cartId_variantId: { cartId: cart.id, variantId },
        },
      });
    } else {
      // Update quantity
      await prisma.cartItem.update({
        where: {
          cartId_variantId: { cartId: cart.id, variantId },
        },
        data: { quantity },
      });
    }

    return NextResponse.json({
      success: true,
      message: quantity === 0 ? 'Item removed' : 'Cart updated',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid input' } },
        { status: 400 }
      );
    }

    console.error('Error updating cart:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to update cart' } },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const variantId = searchParams.get('variantId');

    if (!variantId) {
      return NextResponse.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: 'variantId required' } },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const sessionId = cookieStore.get('cart_session')?.value;
    
    if (!sessionId) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'No cart found' } },
        { status: 400 }
      );
    }

    const cart = await prisma.cart.findFirst({
      where: { sessionId },
    });

    if (!cart) {
      return NextResponse.json(
        { success: false, error: { code: 'NO_CART', message: 'Cart not found' } },
        { status: 400 }
      );
    }

    await prisma.cartItem.delete({
      where: {
        cartId_variantId: { cartId: cart.id, variantId },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Item removed from cart',
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to remove from cart' } },
      { status: 500 }
    );
  }
}
