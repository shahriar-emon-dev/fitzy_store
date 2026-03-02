// Admin Marketing API - Coupons & Promotions
import { NextRequest, NextResponse } from 'next/server';
import {
  getCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
  getFlashSales,
  createFlashSale,
  updateFlashSale,
  getAbandonedCarts,
  getAbandonedCartStats,
  getMarketingMetrics,
} from '@/services/marketing/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const resource = searchParams.get('resource') || 'coupons';

    switch (resource) {
      case 'coupons':
        const couponFilters = {
          search: searchParams.get('search') || undefined,
          status: searchParams.get('status') as any || undefined,
          type: searchParams.get('type') as any || undefined,
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '20'),
        };
        const coupons = await getCoupons(couponFilters);
        return NextResponse.json({ success: true, ...coupons });

      case 'coupon':
        const couponId = searchParams.get('id');
        if (!couponId) {
          return NextResponse.json(
            { success: false, error: 'Coupon ID required' },
            { status: 400 }
          );
        }
        const coupon = await getCouponById(couponId);
        return NextResponse.json({ success: true, data: coupon });

      case 'flash_sales':
        const flashSaleFilters = {
          status: searchParams.get('status') as any || undefined,
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '20'),
        };
        const flashSales = await getFlashSales(flashSaleFilters);
        return NextResponse.json({ success: true, ...flashSales });

      case 'abandoned_carts':
        const abandonedFilters = {
          status: searchParams.get('status') as any || undefined,
          minValue: searchParams.get('minValue') ? parseFloat(searchParams.get('minValue')!) : undefined,
          daysOld: searchParams.get('daysOld') ? parseInt(searchParams.get('daysOld')!) : undefined,
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '20'),
        };
        const abandonedCarts = await getAbandonedCarts(abandonedFilters);
        return NextResponse.json({ success: true, ...abandonedCarts });

      case 'abandoned_stats':
        const abandonedStats = await getAbandonedCartStats();
        return NextResponse.json({ success: true, data: abandonedStats });

      case 'metrics':
        const metrics = await getMarketingMetrics();
        return NextResponse.json({ success: true, data: metrics });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid resource' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Marketing API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const resource = body.resource || 'coupon';

    switch (resource) {
      case 'coupon':
        const coupon = await createCoupon({
          code: body.code,
          description: body.description,
          discountType: body.discountType,
          discountValue: body.discountValue,
          minPurchaseAmount: body.minPurchaseAmount,
          maxDiscountAmount: body.maxDiscountAmount,
          usageLimit: body.usageLimit,
          usageLimitPerCustomer: body.usageLimitPerCustomer,
          startsAt: body.startsAt,
          expiresAt: body.expiresAt,
          applicableProductIds: body.applicableProductIds,
          applicableCategoryIds: body.applicableCategoryIds,
          excludedProductIds: body.excludedProductIds,
        });
        return NextResponse.json({ success: true, data: coupon }, { status: 201 });

      case 'flash_sale':
        const flashSale = await createFlashSale({
          name: body.name,
          description: body.description,
          startsAt: body.startsAt,
          endsAt: body.endsAt,
          products: body.products,
        });
        return NextResponse.json({ success: true, data: flashSale }, { status: 201 });

      case 'validate_coupon':
        const validation = await validateCoupon(
          body.code,
          body.customerId,
          body.cartTotal,
          body.productIds
        );
        return NextResponse.json({ success: true, data: validation });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid resource' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Marketing POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const resource = body.resource || 'coupon';

    switch (resource) {
      case 'coupon':
        if (!body.id) {
          return NextResponse.json(
            { success: false, error: 'Coupon ID required' },
            { status: 400 }
          );
        }
        const coupon = await updateCoupon(body.id, body);
        return NextResponse.json({ success: true, data: coupon });

      case 'flash_sale':
        if (!body.id) {
          return NextResponse.json(
            { success: false, error: 'Flash sale ID required' },
            { status: 400 }
          );
        }
        const flashSale = await updateFlashSale(body.id, body);
        return NextResponse.json({ success: true, data: flashSale });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid resource' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Marketing PUT error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const resource = searchParams.get('resource') || 'coupon';

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'ID required' },
        { status: 400 }
      );
    }

    switch (resource) {
      case 'coupon':
        await deleteCoupon(id);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid resource' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Marketing DELETE error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
