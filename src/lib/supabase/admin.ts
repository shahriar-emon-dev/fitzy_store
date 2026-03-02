// Supabase Admin Client - For server-side operations with service role
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// Admin client with service role for bypassing RLS when needed
// Note: Using 'any' type to avoid complex TypeScript inference issues with Supabase
// The Database type is still available for reference types
const supabaseAdmin: any = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export { supabaseAdmin };
export type { Database };

// Helper function to get admin client
export function getAdminClient() {
  return supabaseAdmin;
}

// Types for common operations
export interface PaginationParams {
  page?: number;
  perPage?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

// Build range for Supabase pagination
export function buildPaginationRange(page: number = 1, perPage: number = 20) {
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  return { from, to };
}

// Create paginated response
export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number = 1,
  perPage: number = 20
): PaginatedResponse<T> {
  return {
    data,
    pagination: {
      page,
      perPage,
      total,
      totalPages: Math.ceil(total / perPage),
    },
  };
}
