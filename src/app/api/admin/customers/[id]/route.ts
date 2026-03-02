// Admin Customer Details API
import { NextRequest, NextResponse } from 'next/server';
import {
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  addCustomerTag,
  removeCustomerTag,
  addCustomerNote,
  blacklistCustomer,
  unblacklistCustomer,
} from '@/services/customers/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const customer = await getCustomerById(id);

    if (!customer) {
      return NextResponse.json(
        { success: false, error: 'Customer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: customer });
  } catch (error: any) {
    console.error('Get customer error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Handle specific actions
    if (body.action === 'add_tag') {
      const result = await addCustomerTag(id, body.tag);
      return NextResponse.json({ success: true, data: result });
    }

    if (body.action === 'remove_tag') {
      const result = await removeCustomerTag(id, body.tag);
      return NextResponse.json({ success: true, data: result });
    }

    if (body.action === 'add_note') {
      const result = await addCustomerNote(id, body.note, body.userId);
      return NextResponse.json({ success: true, data: result });
    }

    if (body.action === 'blacklist') {
      const result = await blacklistCustomer(id, body.reason);
      return NextResponse.json({ success: true, data: result });
    }

    if (body.action === 'unblacklist') {
      const result = await unblacklistCustomer(id);
      return NextResponse.json({ success: true, data: result });
    }

    // Default: update customer
    const customer = await updateCustomer(id, {
      name: body.name,
      email: body.email,
      status: body.status,
      riskLevel: body.riskLevel,
    });

    return NextResponse.json({ success: true, data: customer });
  } catch (error: any) {
    console.error('Update customer error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteCustomer(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete customer error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
