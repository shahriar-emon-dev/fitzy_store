// Admin Inventory API
import { NextRequest, NextResponse } from 'next/server';
import {
  getStockItems,
  adjustStock,
  getStockMovements,
  reserveStockForOrder,
  getInventoryValuation,
} from '@/services/inventory/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    switch (action) {
      case 'movements':
        const movements = await getStockMovements({
          productId: searchParams.get('productId') || undefined,
          type: searchParams.get('type') as any || undefined,
          dateFrom: searchParams.get('dateFrom') || undefined,
          dateTo: searchParams.get('dateTo') || undefined,
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '50'),
        });
        return NextResponse.json({ success: true, ...movements });

      case 'valuation':
        const valuation = await getInventoryValuation();
        return NextResponse.json({ success: true, data: valuation });

      default:
        // Get stock items
        const filters = {
          search: searchParams.get('search') || undefined,
          warehouseId: searchParams.get('warehouseId') || undefined,
          lowStock: searchParams.get('lowStock') === 'true',
          page: parseInt(searchParams.get('page') || '1'),
          limit: parseInt(searchParams.get('limit') || '50'),
        };

        const data = await getStockItems(filters);
        return NextResponse.json({ success: true, ...data });
    }
  } catch (error: any) {
    console.error('Inventory API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    switch (body.action) {
      case 'adjust':
        const adjustment = await adjustStock({
          variantId: body.variantId,
          warehouseId: body.warehouseId,
          type: body.type || 'ADJUST',
          quantity: body.quantity,
          reference: body.reference,
          referenceId: body.referenceId,
          note: body.reason || body.note,
          adjustedBy: body.userId,
        });
        return NextResponse.json({ success: true, data: adjustment });

      case 'reserve':
        const reservation = await reserveStockForOrder(
          body.items,
          body.orderId
        );
        return NextResponse.json({ success: true, data: reservation });

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error: any) {
    console.error('Inventory POST error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
