// Admin Product Details API
import { NextRequest, NextResponse } from 'next/server';
import {
  getProductById,
  updateProduct,
  deleteProduct,
} from '@/services/products/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    console.error('Get product error:', error);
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

    const product = await updateProduct(id, {
      name: body.name,
      description: body.description,
      short_description: body.shortDescription || body.short_description,
      category_id: body.categoryId || body.category_id,
      brand_id: body.brandId || body.brand_id,
      cost_price: body.costPrice || body.cost_price,
      selling_price: body.sellingPrice || body.selling_price || body.price,
      compare_at_price: body.compareAtPrice || body.compare_at_price,
      status: body.status,
      is_featured: body.isFeatured || body.is_featured,
      meta_title: body.metaTitle || body.meta_title,
      meta_description: body.metaDescription || body.meta_description,
      images: body.images,
      attributes: body.attributes,
    });

    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    console.error('Update product error:', error);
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
    await deleteProduct(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
