// Product Service - Business logic for product management
import { prisma } from '@/lib/prisma';
import { generateSlug, generateSKU } from '@/lib/utils';
import type { Product, ProductVariant, ProductStatus, PaginatedResponse } from '@/types';

export interface ProductFilters {
  categoryId?: string;
  brandId?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  shortDescription?: string;
  categoryId?: string;
  brandId?: string;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  variants?: CreateVariantInput[];
  images?: { url: string; alt?: string }[];
  attributes?: { name: string; value: string }[];
}

export interface CreateVariantInput {
  name: string;
  sku?: string;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice?: number;
  weight?: number;
  barcode?: string;
  isDefault?: boolean;
}

export interface UpdateProductInput extends Partial<CreateProductInput> {
  id: string;
}

// ==================== Product CRUD ====================

export async function getProducts(
  filters: ProductFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<Product>> {
  const where: any = {
    deletedAt: null,
  };

  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.brandId) where.brandId = filters.brandId;
  if (filters.status) where.status = filters.status;
  if (filters.isFeatured !== undefined) where.isFeatured = filters.isFeatured;
  
  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { sku: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.minPrice || filters.maxPrice) {
    where.sellingPrice = {};
    if (filters.minPrice) where.sellingPrice.gte = filters.minPrice;
    if (filters.maxPrice) where.sellingPrice.lte = filters.maxPrice;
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
        },
        attributes: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count({ where }),
  ]);

  // Transform to Product type with stock info
  const transformedProducts = products.map((product) => ({
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    variants: product.variants.map((v) => ({
      ...v,
      costPrice: Number(v.costPrice),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      stock: v.stockItems.reduce((sum, s) => sum + s.quantity, 0),
    })),
  }));

  return {
    data: transformedProducts as Product[],
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { id, deletedAt: null },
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
      },
      attributes: true,
      reviews: {
        where: { isApproved: true },
        include: { customer: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    variants: product.variants.map((v) => ({
      ...v,
      costPrice: Number(v.costPrice),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      stock: v.stockItems.reduce((sum, s) => sum + s.quantity, 0),
    })),
  } as Product;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({
    where: { slug, deletedAt: null },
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
      },
      attributes: true,
      reviews: {
        where: { isApproved: true },
        include: { customer: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    variants: product.variants.map((v) => ({
      ...v,
      costPrice: Number(v.costPrice),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      stock: v.stockItems.reduce((sum, s) => sum + s.quantity, 0),
    })),
  } as Product;
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const slug = generateSlug(input.name);
  const sku = input.variants?.[0]?.sku || generateSKU();

  const product = await prisma.product.create({
    data: {
      name: input.name,
      slug,
      sku,
      description: input.description,
      shortDescription: input.shortDescription,
      categoryId: input.categoryId,
      brandId: input.brandId,
      costPrice: input.costPrice,
      sellingPrice: input.sellingPrice,
      compareAtPrice: input.compareAtPrice,
      status: input.status || 'DRAFT',
      isFeatured: input.isFeatured || false,
      metaTitle: input.metaTitle,
      metaDescription: input.metaDescription,
      variants: {
        create: input.variants?.map((v, index) => ({
          name: v.name,
          sku: v.sku || `${sku}-${index + 1}`,
          costPrice: v.costPrice,
          sellingPrice: v.sellingPrice,
          compareAtPrice: v.compareAtPrice,
          weight: v.weight,
          barcode: v.barcode,
          isDefault: v.isDefault || index === 0,
          sortOrder: index,
        })) || [{
          name: 'Default',
          sku: sku,
          costPrice: input.costPrice,
          sellingPrice: input.sellingPrice,
          isDefault: true,
          sortOrder: 0,
        }],
      },
      images: {
        create: input.images?.map((img, index) => ({
          url: img.url,
          alt: img.alt,
          sortOrder: index,
        })) || [],
      },
      attributes: {
        create: input.attributes?.map((attr, index) => ({
          name: attr.name,
          value: attr.value,
          sortOrder: index,
        })) || [],
      },
    },
    include: {
      category: true,
      brand: true,
      variants: true,
      images: true,
      attributes: true,
    },
  });

  return {
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    variants: product.variants.map((v) => ({
      ...v,
      costPrice: Number(v.costPrice),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      stock: 0,
    })),
  } as Product;
}

export async function updateProduct(input: UpdateProductInput): Promise<Product> {
  const updateData: any = {};

  if (input.name) {
    updateData.name = input.name;
    updateData.slug = generateSlug(input.name);
  }
  if (input.description !== undefined) updateData.description = input.description;
  if (input.shortDescription !== undefined) updateData.shortDescription = input.shortDescription;
  if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;
  if (input.brandId !== undefined) updateData.brandId = input.brandId;
  if (input.costPrice !== undefined) updateData.costPrice = input.costPrice;
  if (input.sellingPrice !== undefined) updateData.sellingPrice = input.sellingPrice;
  if (input.compareAtPrice !== undefined) updateData.compareAtPrice = input.compareAtPrice;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.isFeatured !== undefined) updateData.isFeatured = input.isFeatured;
  if (input.metaTitle !== undefined) updateData.metaTitle = input.metaTitle;
  if (input.metaDescription !== undefined) updateData.metaDescription = input.metaDescription;

  const product = await prisma.product.update({
    where: { id: input.id },
    data: updateData,
    include: {
      category: true,
      brand: true,
      variants: {
        include: {
          stockItems: true,
        },
      },
      images: true,
      attributes: true,
    },
  });

  return {
    ...product,
    costPrice: Number(product.costPrice),
    sellingPrice: Number(product.sellingPrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    variants: product.variants.map((v) => ({
      ...v,
      costPrice: Number(v.costPrice),
      sellingPrice: Number(v.sellingPrice),
      compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
      weight: v.weight ? Number(v.weight) : undefined,
      stock: v.stockItems.reduce((sum, s) => sum + s.quantity, 0),
    })),
  } as Product;
}

export async function deleteProduct(id: string): Promise<void> {
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

// ==================== Categories ====================

export async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    include: {
      children: {
        include: {
          _count: { select: { products: true } },
        },
      },
      _count: { select: { products: true } },
    },
    orderBy: { sortOrder: 'asc' },
  });

  return categories;
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    include: {
      children: true,
      parent: true,
      products: {
        where: { status: 'ACTIVE', deletedAt: null },
        include: {
          variants: true,
          images: true,
        },
        take: 20,
      },
    },
  });
}

// ==================== Featured & Flash Sales ====================

export async function getFeaturedProducts(limit = 8) {
  const products = await prisma.product.findMany({
    where: {
      status: 'ACTIVE',
      isFeatured: true,
      deletedAt: null,
    },
    include: {
      variants: true,
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      reviews: { where: { isApproved: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return products.map((p) => ({
    ...p,
    sellingPrice: Number(p.sellingPrice),
    rating: p.reviews.length > 0 
      ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length 
      : 0,
    reviewCount: p.reviews.length,
  }));
}

export async function getActiveFlashSales() {
  const now = new Date();
  
  const flashSales = await prisma.flashSale.findMany({
    where: {
      isActive: true,
      startsAt: { lte: now },
      endsAt: { gte: now },
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: {
                include: {
                  images: { take: 1 },
                },
              },
            },
          },
        },
      },
    },
  });

  return flashSales;
}
