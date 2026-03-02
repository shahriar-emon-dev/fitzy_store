// CMS / Content Service - Supabase Implementation
// Business logic for pages, blog posts, and menus
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse } from '@/lib/supabase/admin';

export type PageStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type ContentType = 'PAGE' | 'BLOG_POST' | 'FAQ';

export interface PageFilters {
  search?: string;
  status?: PageStatus;
  type?: ContentType;
  page?: number;
  limit?: number;
}

// ==================== Pages ====================

export async function getPages(filters: PageFilters = {}) {
  const { search, status, type, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('pages')
    .select(`
      *,
      author:users(id, name)
    `, { count: 'exact' });

  if (search) {
    query = query.or(`title.ilike.%${search}%,slug.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  if (type) query = query.eq('type', type);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function getPageById(pageId: string) {
  const { data, error } = await supabaseAdmin
    .from('pages')
    .select(`
      *,
      author:users(id, name)
    `)
    .eq('id', pageId)
    .single();

  if (error) throw error;
  return data;
}

export async function getPageBySlug(slug: string) {
  const { data, error } = await supabaseAdmin
    .from('pages')
    .select(`
      *,
      author:users(id, name)
    `)
    .eq('slug', slug)
    .eq('status', 'PUBLISHED')
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createPage(data: {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  type?: ContentType;
  featuredImage?: string;
  metaTitle?: string;
  metaDescription?: string;
  authorId?: string;
  status?: PageStatus;
}) {
  const { data: page, error } = await supabaseAdmin
    .from('pages')
    .insert({
      title: data.title,
      slug: data.slug,
      content: data.content,
      excerpt: data.excerpt,
      type: data.type || 'PAGE',
      featured_image: data.featuredImage,
      meta_title: data.metaTitle || data.title,
      meta_description: data.metaDescription || data.excerpt,
      author_id: data.authorId,
      status: data.status || 'DRAFT',
    })
    .select()
    .single();

  if (error) throw error;
  return page;
}

export async function updatePage(
  pageId: string,
  data: Partial<Parameters<typeof createPage>[0]>
) {
  const updateData: any = {};

  if (data.title) updateData.title = data.title;
  if (data.slug) updateData.slug = data.slug;
  if (data.content !== undefined) updateData.content = data.content;
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
  if (data.type) updateData.type = data.type;
  if (data.featuredImage !== undefined) updateData.featured_image = data.featuredImage;
  if (data.metaTitle !== undefined) updateData.meta_title = data.metaTitle;
  if (data.metaDescription !== undefined) updateData.meta_description = data.metaDescription;
  if (data.status) {
    updateData.status = data.status;
    if (data.status === 'PUBLISHED') {
      updateData.published_at = new Date().toISOString();
    }
  }

  const { data: page, error } = await supabaseAdmin
    .from('pages')
    .update(updateData)
    .eq('id', pageId)
    .select()
    .single();

  if (error) throw error;
  return page;
}

export async function deletePage(pageId: string) {
  const { error } = await supabaseAdmin
    .from('pages')
    .delete()
    .eq('id', pageId);

  if (error) throw error;
}

export async function publishPage(pageId: string) {
  return updatePage(pageId, { status: 'PUBLISHED' });
}

export async function unpublishPage(pageId: string) {
  return updatePage(pageId, { status: 'DRAFT' });
}

// ==================== Blog Posts ====================

export interface BlogFilters {
  search?: string;
  status?: PageStatus;
  categoryId?: string;
  tagId?: string;
  authorId?: string;
  page?: number;
  limit?: number;
}

export async function getBlogPosts(filters: BlogFilters = {}) {
  const { search, status, categoryId, authorId, page = 1, limit = 20 } = filters;

  let query = supabaseAdmin
    .from('pages')
    .select(`
      *,
      author:users(id, name, avatar),
      categories:page_categories(category:blog_categories(id, name, slug))
    `, { count: 'exact' })
    .eq('type', 'BLOG_POST');

  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  if (authorId) query = query.eq('author_id', authorId);

  const { from, to } = buildPaginationRange(page, limit);
  query = query.order('published_at', { ascending: false, nullsFirst: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, limit);
}

export async function getPublishedBlogPosts(limit: number = 10) {
  const { data, error } = await supabaseAdmin
    .from('pages')
    .select(`
      id, title, slug, excerpt, featured_image, published_at,
      author:users(id, name, avatar)
    `)
    .eq('type', 'BLOG_POST')
    .eq('status', 'PUBLISHED')
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// ==================== Blog Categories ====================

export async function getBlogCategories() {
  const { data, error } = await supabaseAdmin
    .from('blog_categories')
    .select(`
      *,
      posts:page_categories(count)
    `)
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createBlogCategory(data: {
  name: string;
  slug: string;
  description?: string;
}) {
  const { data: category, error } = await supabaseAdmin
    .from('blog_categories')
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description,
    })
    .select()
    .single();

  if (error) throw error;
  return category;
}

// ==================== Menus ====================

export async function getMenus() {
  const { data, error } = await supabaseAdmin
    .from('menus')
    .select(`
      *,
      items:menu_items(
        *,
        children:menu_items(*)
      )
    `)
    .order('name', { ascending: true });

  if (error) throw error;

  // Sort items by position and restructure
  return (data || []).map((menu: any) => ({
    ...menu,
    items: buildMenuTree(menu.items || []),
  }));
}

function buildMenuTree(items: any[]): any[] {
  const rootItems = items
    .filter(item => !item.parent_id)
    .sort((a, b) => a.position - b.position);

  return rootItems.map(item => ({
    ...item,
    children: items
      .filter(child => child.parent_id === item.id)
      .sort((a, b) => a.position - b.position),
  }));
}

export async function getMenuByLocation(location: string) {
  const { data, error } = await supabaseAdmin
    .from('menus')
    .select(`
      *,
      items:menu_items(*)
    `)
    .eq('location', location)
    .eq('is_active', true)
    .single();

  if (error && error.code !== 'PGRST116') throw error;

  if (!data) return null;

  return {
    ...data,
    items: buildMenuTree(data.items || []),
  };
}

export async function createMenu(data: {
  name: string;
  location: string;
  items?: Array<{
    label: string;
    url: string;
    type?: 'LINK' | 'PAGE' | 'CATEGORY' | 'COLLECTION';
    pageId?: string;
    position?: number;
    parentId?: string;
  }>;
}) {
  // Create menu
  const { data: menu, error: menuError } = await supabaseAdmin
    .from('menus')
    .insert({
      name: data.name,
      location: data.location,
      is_active: true,
    })
    .select()
    .single();

  if (menuError) throw menuError;

  // Add items if provided
  if (data.items && data.items.length > 0) {
    const itemInserts = data.items.map((item, index) => ({
      menu_id: menu.id,
      label: item.label,
      url: item.url,
      type: item.type || 'LINK',
      page_id: item.pageId,
      position: item.position ?? index,
      parent_id: item.parentId,
    }));

    await supabaseAdmin.from('menu_items').insert(itemInserts);
  }

  return menu;
}

export async function updateMenu(
  menuId: string,
  data: {
    name?: string;
    location?: string;
    isActive?: boolean;
    items?: Array<{
      id?: string;
      label: string;
      url: string;
      type?: string;
      pageId?: string;
      position?: number;
      parentId?: string;
    }>;
  }
) {
  // Update menu
  const updateData: any = {};
  if (data.name) updateData.name = data.name;
  if (data.location) updateData.location = data.location;
  if (data.isActive !== undefined) updateData.is_active = data.isActive;

  if (Object.keys(updateData).length > 0) {
    await supabaseAdmin
      .from('menus')
      .update(updateData)
      .eq('id', menuId);
  }

  // Update items if provided (replace all)
  if (data.items) {
    // Delete existing items
    await supabaseAdmin.from('menu_items').delete().eq('menu_id', menuId);

    // Insert new items
    if (data.items.length > 0) {
      const itemInserts = data.items.map((item, index) => ({
        menu_id: menuId,
        label: item.label,
        url: item.url,
        type: item.type || 'LINK',
        page_id: item.pageId,
        position: item.position ?? index,
        parent_id: item.parentId,
      }));

      await supabaseAdmin.from('menu_items').insert(itemInserts);
    }
  }

  return getMenuById(menuId);
}

export async function getMenuById(menuId: string) {
  const { data, error } = await supabaseAdmin
    .from('menus')
    .select(`
      *,
      items:menu_items(*)
    `)
    .eq('id', menuId)
    .single();

  if (error) throw error;

  return {
    ...data,
    items: buildMenuTree(data.items || []),
  };
}

export async function deleteMenu(menuId: string) {
  // Items deleted via cascade
  const { error } = await supabaseAdmin
    .from('menus')
    .delete()
    .eq('id', menuId);

  if (error) throw error;
}

// ==================== FAQs ====================

export async function getFAQs(categoryId?: string) {
  let query = supabaseAdmin
    .from('faqs')
    .select(`
      *,
      category:faq_categories(id, name)
    `)
    .eq('is_active', true)
    .order('position', { ascending: true });

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getFAQCategories() {
  const { data, error } = await supabaseAdmin
    .from('faq_categories')
    .select(`
      *,
      faqs:faqs(count)
    `)
    .order('position', { ascending: true });

  if (error) throw error;
  return data;
}

export async function createFAQ(data: {
  question: string;
  answer: string;
  categoryId?: string;
  position?: number;
}) {
  const { data: faq, error } = await supabaseAdmin
    .from('faqs')
    .insert({
      question: data.question,
      answer: data.answer,
      category_id: data.categoryId,
      position: data.position || 0,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return faq;
}

// ==================== SEO Metadata ====================

export async function getPageSEO(slug: string) {
  const { data, error } = await supabaseAdmin
    .from('pages')
    .select('meta_title, meta_description, featured_image')
    .eq('slug', slug)
    .eq('status', 'PUBLISHED')
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getGlobalSEOSettings() {
  const { data, error } = await supabaseAdmin
    .from('settings')
    .select('value')
    .eq('key', 'seo_settings')
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data?.value ? JSON.parse(data.value) : null;
}
