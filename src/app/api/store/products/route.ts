// Store Products API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const perPage = parseInt(searchParams.get('perPage') || '20');
    const categoryId = searchParams.get('categoryId');
    const brandId = searchParams.get('brandId');
    const search = searchParams.get('search');
    const featured = searchParams.get('featured');
    const flashSale = searchParams.get('flashSale');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    const where: any = {
      status: 'ACTIVE',
      deletedAt: null,
    };

    if (categoryId) where.categoryId = categoryId;
    if (brandId) where.brandId = brandId;
    if (featured === 'true') where.isFeatured = true;
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minPrice || maxPrice) {
      where.sellingPrice = {};
      if (minPrice) where.sellingPrice.gte = parseFloat(minPrice);
      if (maxPrice) where.sellingPrice.lte = parseFloat(maxPrice);
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          brand: true,
          variants: {
            include: {
              stockItems: true,
            },
          },
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 3,
          },
          reviews: {
            where: { isApproved: true },
            select: { rating: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * perPage,
        take: perPage,
      }),
      prisma.product.count({ where }),
    ]);

    // Transform products
    const transformedProducts = products.map((product) => {
      const avgRating = product.reviews.length > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
        : 0;

      const totalStock = product.variants.reduce((sum, v) => 
        sum + v.stockItems.reduce((s, si) => s + si.quantity, 0), 0
      );

      return {
        id: product.id,
        name: product.name,
        slug: product.slug,
        shortDescription: product.shortDescription,
        category: product.category?.name,
        categorySlug: product.category?.slug,
        brand: product.brand?.name,
        sellingPrice: Number(product.sellingPrice),
        compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
        images: product.images.map(img => img.url),
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length,
        inStock: totalStock > 0,
        isFeatured: product.isFeatured,
      };
    });

    return NextResponse.json({
      success: true,
      data: transformedProducts,
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch products' } },
      { status: 500 }
    );
  }
}
