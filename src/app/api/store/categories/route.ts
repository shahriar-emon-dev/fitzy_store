// Store Categories API
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get('parentId');
    const includeProducts = searchParams.get('includeProducts') === 'true';

    const where: any = {
      isActive: true,
    };

    if (parentId === 'null' || !parentId) {
      where.parentId = null;
    } else {
      where.parentId = parentId;
    }

    const categories = await prisma.category.findMany({
      where,
      include: {
        children: {
          where: { isActive: true },
          include: {
            _count: { select: { products: true } },
          },
          orderBy: { sortOrder: 'asc' },
        },
        _count: { select: { products: true } },
        ...(includeProducts && {
          products: {
            where: { status: 'ACTIVE', deletedAt: null },
            include: {
              images: { take: 1 },
              variants: {
                include: {
                  stockItems: true,
                },
              },
            },
            take: 8,
          },
        }),
      },
      orderBy: { sortOrder: 'asc' },
    });

    const transformedCategories = categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      productCount: cat._count.products,
      children: cat.children.map(child => ({
        id: child.id,
        name: child.name,
        slug: child.slug,
        productCount: child._count.products,
      })),
      ...(includeProducts && {
        products: (cat as any).products?.map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          sellingPrice: Number(p.sellingPrice),
          compareAtPrice: p.compareAtPrice ? Number(p.compareAtPrice) : null,
          image: p.images[0]?.url,
          inStock: p.variants.some((v: any) => 
            v.stockItems.reduce((sum: number, si: any) => sum + si.quantity, 0) > 0
          ),
        })),
      }),
    }));

    return NextResponse.json({
      success: true,
      data: transformedCategories,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: 'Failed to fetch categories' } },
      { status: 500 }
    );
  }
}
