// Store Product Detail API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug, status: 'ACTIVE', deletedAt: null },
      include: {
        category: true,
        brand: true,
        variants: {
          include: {
            stockItems: {
              select: { quantity: true },
            },
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        attributes: {
          orderBy: { sortOrder: 'asc' },
        },
        reviews: {
          where: { isApproved: true },
          include: {
            customer: {
              select: { name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
        { status: 404 }
      );
    }

    // Calculate rating
    const avgRating = product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

    // Transform product
    const transformedProduct = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      shortDescription: product.shortDescription,
      category: product.category ? {
        id: product.category.id,
        name: product.category.name,
        slug: product.category.slug,
      } : null,
      brand: product.brand ? {
        id: product.brand.id,
        name: product.brand.name,
        slug: product.brand.slug,
      } : null,
      sellingPrice: Number(product.sellingPrice),
      compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
      isFeatured: product.isFeatured,
      metaTitle: product.metaTitle,
      metaDescription: product.metaDescription,
      variants: product.variants.map(v => ({
        id: v.id,
        name: v.name,
        sku: v.sku,
        sellingPrice: Number(v.sellingPrice),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        weight: v.weight ? Number(v.weight) : null,
        barcode: v.barcode,
        isDefault: v.isDefault,
        stock: v.stockItems.reduce((sum, si) => sum + si.quantity, 0),
      })),
      images: product.images.map(img => ({
        id: img.id,
        url: img.url,
        alt: img.alt,
      })),
      attributes: product.attributes.map(attr => ({
        name: attr.name,
        value: attr.value,
      })),
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: product.reviews.length,
      reviews: product.reviews.map(r => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        customerName: r.customer.name,
        isVerifiedPurchase: r.isVerifiedPurchase,
        createdAt: r.createdAt,
      })),
    };

    return NextResponse.json({
      success: true,
      data: transformedProduct,
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch product' } },
      { status: 500 }
    );
  }
}
