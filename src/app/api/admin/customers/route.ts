// Admin Customers API
import { NextRequest, NextResponse } from 'next/server';
import {
  getCustomers,
  createCustomer,
  getCustomerStats,
} from '@/services/customers/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Check for specific actions
    const action = searchParams.get('action');

    if (action === 'stats') {
      const stats = await getCustomerStats();
      return NextResponse.json({ success: true, data: stats });
    }

    // Default: list customers with filters
    const filters = {
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') as any || undefined,
      riskLevel: searchParams.get('riskLevel') as any || undefined,
      tags: searchParams.get('tags')?.split(',') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const data = await getCustomers(filters);
    return NextResponse.json({ success: true, ...data });
  } catch (error: any) {
    console.error('Customers API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const customer = await createCustomer({
      name: body.name,
      phone: body.phone,
      email: body.email,
      address: body.address,
      tags: body.tags,
    });

    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (error: any) {
    console.error('Create customer error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
