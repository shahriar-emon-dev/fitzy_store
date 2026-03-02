// Admin Products API
import { NextRequest, NextResponse } from 'next/server';
import {
  getProducts,
  createProduct,
  searchProducts,
  getCategories,
  getBrands,
  getCollections,
} from '@/services/products/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Check for specific actions
    const action = searchParams.get('action');
    
    if (action === 'search') {
      const query = searchParams.get('q') || '';
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const data = await searchProducts(query, {}, page, limit);
      return NextResponse.json({ success: true, data });
    }

    if (action === 'categories') {
      const data = await getCategories();
      return NextResponse.json({ success: true, data });
    }

    if (action === 'brands') {
      const data = await getBrands();
      return NextResponse.json({ success: true, data });
    }

    if (action === 'collections') {
      const data = await getCollections();
      return NextResponse.json({ success: true, data });
    }

    // Default: list products with filters
    const filters = {
      search: searchParams.get('search') || undefined,
      categoryId: searchParams.get('categoryId') || undefined,
      brandId: searchParams.get('brandId') || undefined,
      status: searchParams.get('status') as any || undefined,
      minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '20'),
    };

    const data = await getProducts(filters);
    return NextResponse.json({ success: true, ...data });
  } catch (error: any) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const product = await createProduct({
      name: body.name,
      description: body.description,
      short_description: body.shortDescription || body.short_description,
      category_id: body.categoryId || body.category_id,
      brand_id: body.brandId || body.brand_id,
      cost_price: body.costPrice || body.cost_price || 0,
      selling_price: body.sellingPrice || body.selling_price || body.price || 0,
      compare_at_price: body.compareAtPrice || body.compare_at_price,
      status: body.status || 'DRAFT',
      is_featured: body.isFeatured || body.is_featured,
      meta_title: body.metaTitle || body.meta_title,
      meta_description: body.metaDescription || body.meta_description,
      images: body.images,
      attributes: body.attributes,
      variants: body.variants,
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
