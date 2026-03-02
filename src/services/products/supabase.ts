// Product Service - Supabase Implementation
// Business logic for product management using Supabase
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse, type PaginatedResponse } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type Product = Database['public']['Tables']['products']['Row'];
type ProductInsert = Database['public']['Tables']['products']['Insert'];
type ProductVariant = Database['public']['Tables']['product_variants']['Row'];
type ProductImage = Database['public']['Tables']['product_images']['Row'];

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export interface ProductFilters {
  categoryId?: string;
  brandId?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  collectionId?: string;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  short_description?: string;
  category_id?: string;
  brand_id?: string;
  cost_price: number;
  selling_price: number;
  compare_at_price?: number;
  status?: ProductStatus;
  is_featured?: boolean;
  meta_title?: string;
  meta_description?: string;
  variants?: CreateVariantInput[];
  images?: { url: string; alt?: string }[];
  attributes?: { name: string; value: string }[];
}

export interface CreateVariantInput {
  name: string;
  sku?: string;
  cost_price: number;
  selling_price: number;
  compare_at_price?: number;
  weight?: number;
  barcode?: string;
  is_default?: boolean;
}

export interface ProductWithRelations extends Product {
  category?: Database['public']['Tables']['categories']['Row'] | null;
  brand?: Database['public']['Tables']['brands']['Row'] | null;
  variants?: (ProductVariant & { stock_items?: Database['public']['Tables']['stock_items']['Row'][] })[];
  images?: ProductImage[];
  attributes?: Database['public']['Tables']['product_attributes']['Row'][];
}

// Generate slug from text
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Generate unique SKU
function generateSKU(prefix: string = 'SKU'): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}${random}`;
}

// ==================== Product CRUD ====================

export async function getProducts(
  filters: ProductFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<ProductWithRelations>> {
  const { from, to } = buildPaginationRange(page, perPage);
  
  let query = supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      variants:product_variants(
        *,
        stock_items(*)
      ),
      images:product_images(*),
      attributes:product_attributes(*)
    `, { count: 'exact' })
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range(from, to);

  // Apply filters
  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }
  if (filters.brandId) {
    query = query.eq('brand_id', filters.brandId);
  }
  if (filters.status) {
    query = query.eq('status', filters.status);
  }
  if (filters.isFeatured !== undefined) {
    query = query.eq('is_featured', filters.isFeatured);
  }
  if (filters.search) {
    query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
  }
  if (filters.minPrice) {
    query = query.gte('selling_price', filters.minPrice);
  }
  if (filters.maxPrice) {
    query = query.lte('selling_price', filters.maxPrice);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

export async function getProductById(id: string): Promise<ProductWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      variants:product_variants(
        *,
        stock_items(*)
      ),
      images:product_images(*),
      attributes:product_attributes(*)
    `)
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      variants:product_variants(
        *,
        stock_items(*)
      ),
      images:product_images(*),
      attributes:product_attributes(*),
      reviews:product_reviews(*)
    `)
    .eq('slug', slug)
    .eq('status', 'ACTIVE')
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }

  return data;
}

export async function createProduct(input: CreateProductInput): Promise<ProductWithRelations> {
  const slug = generateSlug(input.name);
  const sku = generateSKU();

  // Create product
  const { data: product, error: productError } = await supabaseAdmin
    .from('products')
    .insert({
      name: input.name,
      slug,
      sku,
      description: input.description,
      short_description: input.short_description,
      category_id: input.category_id,
      brand_id: input.brand_id,
      cost_price: input.cost_price,
      selling_price: input.selling_price,
      compare_at_price: input.compare_at_price,
      status: input.status || 'DRAFT',
      is_featured: input.is_featured || false,
      meta_title: input.meta_title,
      meta_description: input.meta_description,
    })
    .select()
    .single();

  if (productError) throw productError;

  // Create default variant if no variants provided
  const variants = input.variants?.length ? input.variants : [{
    name: 'Default',
    cost_price: input.cost_price,
    selling_price: input.selling_price,
    is_default: true,
  }];

  // Create variants
  const variantData = variants.map((v, index) => ({
    product_id: product.id,
    name: v.name,
    sku: v.sku || `${sku}-V${index + 1}`,
    cost_price: v.cost_price,
    selling_price: v.selling_price,
    compare_at_price: v.compare_at_price,
    weight: v.weight,
    barcode: v.barcode,
    is_default: v.is_default || index === 0,
    sort_order: index,
  }));

  const { error: variantError } = await supabaseAdmin
    .from('product_variants')
    .insert(variantData);

  if (variantError) throw variantError;

  // Create images if provided
  if (input.images?.length) {
    const imageData = input.images.map((img, index) => ({
      product_id: product.id,
      url: img.url,
      alt: img.alt,
      sort_order: index,
    }));

    await supabaseAdmin.from('product_images').insert(imageData);
  }

  // Create attributes if provided
  if (input.attributes?.length) {
    const attrData = input.attributes.map((attr, index) => ({
      product_id: product.id,
      name: attr.name,
      value: attr.value,
      sort_order: index,
    }));

    await supabaseAdmin.from('product_attributes').insert(attrData);
  }

  // Return full product with relations
  return getProductById(product.id) as Promise<ProductWithRelations>;
}

export async function updateProduct(
  id: string,
  input: Partial<CreateProductInput>
): Promise<ProductWithRelations> {
  const updateData: any = {};

  if (input.name) {
    updateData.name = input.name;
    updateData.slug = generateSlug(input.name);
  }
  if (input.description !== undefined) updateData.description = input.description;
  if (input.short_description !== undefined) updateData.short_description = input.short_description;
  if (input.category_id !== undefined) updateData.category_id = input.category_id;
  if (input.brand_id !== undefined) updateData.brand_id = input.brand_id;
  if (input.cost_price !== undefined) updateData.cost_price = input.cost_price;
  if (input.selling_price !== undefined) updateData.selling_price = input.selling_price;
  if (input.compare_at_price !== undefined) updateData.compare_at_price = input.compare_at_price;
  if (input.status !== undefined) updateData.status = input.status;
  if (input.is_featured !== undefined) updateData.is_featured = input.is_featured;
  if (input.meta_title !== undefined) updateData.meta_title = input.meta_title;
  if (input.meta_description !== undefined) updateData.meta_description = input.meta_description;

  const { error } = await supabaseAdmin
    .from('products')
    .update(updateData)
    .eq('id', id);

  if (error) throw error;

  return getProductById(id) as Promise<ProductWithRelations>;
}

export async function deleteProduct(id: string): Promise<void> {
  // Soft delete
  const { error } = await supabaseAdmin
    .from('products')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function bulkUpdateProductStatus(
  ids: string[],
  status: ProductStatus
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('products')
    .update({ status })
    .in('id', ids);

  if (error) throw error;
}

// ==================== Categories ====================

export async function getCategories(includeInactive = false) {
  let query = supabaseAdmin
    .from('categories')
    .select('*')
    .order('sort_order');

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getCategoryBySlug(slug: string) {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ==================== Brands ====================

export async function getBrands(includeInactive = false) {
  let query = supabaseAdmin
    .from('brands')
    .select('*')
    .order('name');

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// ==================== Collections ====================

export async function getCollections(includeInactive = false) {
  let query = supabaseAdmin
    .from('collections')
    .select(`
      *,
      rules:collection_rules(*)
    `)
    .order('sort_order');

  if (!includeInactive) {
    query = query.eq('is_active', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getCollectionBySlug(slug: string) {
  const { data, error } = await supabaseAdmin
    .from('collections')
    .select(`
      *,
      rules:collection_rules(*),
      products:product_collections(
        product:products(
          *,
          images:product_images(*),
          variants:product_variants(*)
        )
      )
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// ==================== Product Search (Storefront) ====================

export async function searchProducts(
  query: string,
  filters: ProductFilters = {},
  page = 1,
  perPage = 20
) {
  const { from, to } = buildPaginationRange(page, perPage);

  let dbQuery = supabaseAdmin
    .from('products')
    .select(`
      *,
      category:categories(*),
      brand:brands(*),
      variants:product_variants(*),
      images:product_images(*)
    `, { count: 'exact' })
    .eq('status', 'ACTIVE')
    .is('deleted_at', null)
    .or(`name.ilike.%${query}%,description.ilike.%${query}%,sku.ilike.%${query}%`)
    .order('created_at', { ascending: false })
    .range(from, to);

  // Apply additional filters
  if (filters.categoryId) {
    dbQuery = dbQuery.eq('category_id', filters.categoryId);
  }
  if (filters.brandId) {
    dbQuery = dbQuery.eq('brand_id', filters.brandId);
  }
  if (filters.minPrice) {
    dbQuery = dbQuery.gte('selling_price', filters.minPrice);
  }
  if (filters.maxPrice) {
    dbQuery = dbQuery.lte('selling_price', filters.maxPrice);
  }

  const { data, error, count } = await dbQuery;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

// ==================== Featured & Flash Sale ====================

export async function getFeaturedProducts(limit = 8) {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(`
      *,
      images:product_images(*),
      variants:product_variants(*)
    `)
    .eq('status', 'ACTIVE')
    .eq('is_featured', true)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getActiveFlashSales() {
  const now = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from('flash_sales')
    .select(`
      *,
      items:flash_sale_items(
        *,
        variant:product_variants(
          *,
          product:products(
            *,
            images:product_images(*)
          )
        )
      )
    `)
    .eq('is_active', true)
    .lte('starts_at', now)
    .gte('ends_at', now)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}
