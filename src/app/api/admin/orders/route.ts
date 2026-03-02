// Admin Orders API - Supabase Implementation
import { NextRequest, NextResponse } from 'next/server';
import {
  getOrders,
  createOrder,
  getOrderStats,
  bulkUpdateOrderStatus,
} from '@/services/orders/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Check for specific actions
    const action = searchParams.get('action');

    if (action === 'stats') {
      const stats = await getOrderStats();
      return NextResponse.json({ success: true, data: stats });
    }

    // Default: list orders with filters
    const filters = {
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') as any || undefined,
      paymentStatus: searchParams.get('paymentStatus') as any || undefined,
      customerId: searchParams.get('customerId') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      minAmount: searchParams.get('minAmount') ? parseFloat(searchParams.get('minAmount')!) : undefined,
      maxAmount: searchParams.get('maxAmount') ? parseFloat(searchParams.get('maxAmount')!) : undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const data = await getOrders(filters);
    return NextResponse.json({ success: true, ...data });
  } catch (error: any) {
    console.error('Orders API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle bulk status update
    if (body.action === 'bulk_status_update') {
      const result = await bulkUpdateOrderStatus(body.orderIds, body.status);
      return NextResponse.json({ success: true, data: result });
    }

    // Create new order (admin-created)
    const order = await createOrder({
      customerId: body.customerId,
      guestName: body.guestName,
      guestPhone: body.guestPhone,
      guestEmail: body.guestEmail,
      items: body.items,
      shippingAddress: body.shippingAddress,
      shippingCost: body.shippingCost || 0,
      discount: body.discount,
      paymentMethod: body.paymentMethod,
      customerNote: body.customerNote || body.notes,
      couponCode: body.couponCode,
    });

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
