// Inventory Service - Supabase Implementation
// Business logic for inventory management using Supabase
import { supabaseAdmin, buildPaginationRange, createPaginatedResponse, type PaginatedResponse } from '@/lib/supabase/admin';
import type { Database } from '@/types/database';

type Warehouse = Database['public']['Tables']['warehouses']['Row'];
type StockItem = Database['public']['Tables']['stock_items']['Row'];
type StockLedgerEntry = Database['public']['Tables']['stock_ledger_entries']['Row'];

export type StockMovementType = 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'DAMAGE' | 'RETURN';

export interface StockFilters {
  warehouseId?: string;
  lowStock?: boolean;
  search?: string;
}

export interface StockAdjustmentInput {
  variantId: string;
  warehouseId: string;
  type: StockMovementType;
  quantity: number;
  reference?: string;
  referenceId?: string;
  note?: string;
  adjustedBy?: string;
}

export interface StockItemWithRelations extends StockItem {
  variant?: Database['public']['Tables']['product_variants']['Row'] & {
    product?: Database['public']['Tables']['products']['Row'];
  };
  warehouse?: Warehouse;
}

// ==================== Warehouse Management ====================

export async function getWarehouses(): Promise<Warehouse[]> {
  const { data, error } = await supabaseAdmin
    .from('warehouses')
    .select('*')
    .eq('is_active', true)
    .order('is_default', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getDefaultWarehouse(): Promise<Warehouse | null> {
  const { data, error } = await supabaseAdmin
    .from('warehouses')
    .select('*')
    .eq('is_default', true)
    .eq('is_active', true)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createWarehouse(input: {
  name: string;
  code: string;
  address?: string;
  isDefault?: boolean;
}): Promise<Warehouse> {
  // If setting as default, unset other defaults first
  if (input.isDefault) {
    await supabaseAdmin
      .from('warehouses')
      .update({ is_default: false })
      .eq('is_default', true);
  }

  const { data, error } = await supabaseAdmin
    .from('warehouses')
    .insert({
      name: input.name,
      code: input.code,
      address: input.address,
      is_default: input.isDefault || false,
      is_active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ==================== Stock Management ====================

export async function getStockItems(
  filters: StockFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<StockItemWithRelations>> {
  const { from, to } = buildPaginationRange(page, perPage);

  let query = supabaseAdmin
    .from('stock_items')
    .select(`
      *,
      variant:product_variants(
        *,
        product:products(*)
      ),
      warehouse:warehouses(*)
    `, { count: 'exact' })
    .order('updated_at', { ascending: false })
    .range(from, to);

  if (filters.warehouseId) {
    query = query.eq('warehouse_id', filters.warehouseId);
  }

  if (filters.lowStock) {
    // Get items where quantity <= low_stock_threshold
    query = query.filter('quantity', 'lte', 'low_stock_threshold');
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

export async function getStockByVariant(variantId: string, warehouseId?: string): Promise<StockItem[]> {
  let query = supabaseAdmin
    .from('stock_items')
    .select('*')
    .eq('variant_id', variantId);

  if (warehouseId) {
    query = query.eq('warehouse_id', warehouseId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getTotalStock(variantId: string): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from('stock_items')
    .select('quantity')
    .eq('variant_id', variantId);

  if (error) throw error;
  return data?.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0) || 0;
}

export async function getAvailableStock(variantId: string): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from('stock_items')
    .select('quantity, reserved_qty')
    .eq('variant_id', variantId);

  if (error) throw error;
  return data?.reduce((sum: number, item: { quantity: number; reserved_qty: number }) => sum + (item.quantity - item.reserved_qty), 0) || 0;
}

// ==================== Stock Adjustments ====================

export async function adjustStock(input: StockAdjustmentInput): Promise<StockLedgerEntry> {
  // Get or create stock item
  let stockItem = await getOrCreateStockItem(input.variantId, input.warehouseId);

  // Calculate new quantity based on movement type
  let newQuantity = stockItem.quantity;
  let ledgerQuantity = input.quantity;

  switch (input.type) {
    case 'IN':
    case 'RETURN':
      newQuantity += input.quantity;
      break;
    case 'OUT':
    case 'DAMAGE':
      newQuantity -= input.quantity;
      ledgerQuantity = -input.quantity;
      break;
    case 'ADJUST':
      // Direct adjustment - quantity is the new absolute value
      ledgerQuantity = input.quantity - stockItem.quantity;
      newQuantity = input.quantity;
      break;
    case 'RESERVE':
      // Don't change quantity, just reserved_qty
      await supabaseAdmin
        .from('stock_items')
        .update({ reserved_qty: stockItem.reserved_qty + input.quantity })
        .eq('id', stockItem.id);
      break;
    case 'RELEASE':
      await supabaseAdmin
        .from('stock_items')
        .update({ reserved_qty: Math.max(0, stockItem.reserved_qty - input.quantity) })
        .eq('id', stockItem.id);
      break;
  }

  // Update stock quantity (unless it's a reserve/release operation)
  if (input.type !== 'RESERVE' && input.type !== 'RELEASE') {
    await supabaseAdmin
      .from('stock_items')
      .update({ quantity: Math.max(0, newQuantity) })
      .eq('id', stockItem.id);
  }

  // Create ledger entry
  const { data: ledgerEntry, error } = await supabaseAdmin
    .from('stock_ledger_entries')
    .insert({
      variant_id: input.variantId,
      warehouse_id: input.warehouseId,
      type: input.type,
      quantity: ledgerQuantity,
      reference: input.reference,
      reference_id: input.referenceId,
      note: input.note,
      created_by: input.adjustedBy,
    })
    .select()
    .single();

  if (error) throw error;
  return ledgerEntry;
}

async function getOrCreateStockItem(variantId: string, warehouseId: string): Promise<StockItem> {
  const { data: existing } = await supabaseAdmin
    .from('stock_items')
    .select('*')
    .eq('variant_id', variantId)
    .eq('warehouse_id', warehouseId)
    .single();

  if (existing) return existing;

  const { data: newItem, error } = await supabaseAdmin
    .from('stock_items')
    .insert({
      variant_id: variantId,
      warehouse_id: warehouseId,
      quantity: 0,
      reserved_qty: 0,
      low_stock_threshold: 10,
    })
    .select()
    .single();

  if (error) throw error;
  return newItem;
}

// ==================== Stock Ledger ====================

export interface StockMovementFilters {
  productId?: string;
  variantId?: string;
  warehouseId?: string;
  type?: StockMovementType;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export async function getStockMovements(
  filters: StockMovementFilters = {}
): Promise<PaginatedResponse<StockLedgerEntry>> {
  const page = filters.page || 1;
  const perPage = filters.limit || 50;
  const { from, to } = buildPaginationRange(page, perPage);

  let query = supabaseAdmin
    .from('stock_ledger_entries')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (filters.variantId) {
    query = query.eq('variant_id', filters.variantId);
  }
  if (filters.warehouseId) {
    query = query.eq('warehouse_id', filters.warehouseId);
  }
  if (filters.type) {
    query = query.eq('type', filters.type);
  }
  if (filters.dateFrom) {
    query = query.gte('created_at', filters.dateFrom);
  }
  if (filters.dateTo) {
    query = query.lte('created_at', filters.dateTo);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

export async function getStockLedger(
  variantId?: string,
  warehouseId?: string,
  page = 1,
  perPage = 50
): Promise<PaginatedResponse<StockLedgerEntry>> {
  const { from, to } = buildPaginationRange(page, perPage);

  let query = supabaseAdmin
    .from('stock_ledger_entries')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (variantId) {
    query = query.eq('variant_id', variantId);
  }
  if (warehouseId) {
    query = query.eq('warehouse_id', warehouseId);
  }

  const { data, error, count } = await query;

  if (error) throw error;

  return createPaginatedResponse(data || [], count || 0, page, perPage);
}

// ==================== Low Stock Alerts ====================

export async function getLowStockItems(): Promise<StockItemWithRelations[]> {
  const { data, error } = await supabaseAdmin
    .from('stock_items')
    .select(`
      *,
      variant:product_variants(
        *,
        product:products(*)
      ),
      warehouse:warehouses(*)
    `)
    .filter('quantity', 'lte', 'low_stock_threshold');

  if (error) throw error;
  return data || [];
}

export async function getLowStockCount(): Promise<number> {
  const items = await getLowStockItems();
  return items.length;
}

// ==================== Reserve Stock for Orders ====================

export async function reserveStockForOrder(
  items: { variantId: string; quantity: number }[],
  orderId: string
): Promise<void> {
  const defaultWarehouse = await getDefaultWarehouse();
  if (!defaultWarehouse) throw new Error('No default warehouse configured');

  for (const item of items) {
    const available = await getAvailableStock(item.variantId);
    if (available < item.quantity) {
      throw new Error(`Insufficient stock for variant ${item.variantId}`);
    }

    await adjustStock({
      variantId: item.variantId,
      warehouseId: defaultWarehouse.id,
      type: 'RESERVE',
      quantity: item.quantity,
      reference: 'ORDER',
      referenceId: orderId,
    });
  }
}

export async function releaseStockForOrder(
  items: { variantId: string; quantity: number }[],
  orderId: string
): Promise<void> {
  const defaultWarehouse = await getDefaultWarehouse();
  if (!defaultWarehouse) return;

  for (const item of items) {
    await adjustStock({
      variantId: item.variantId,
      warehouseId: defaultWarehouse.id,
      type: 'RELEASE',
      quantity: item.quantity,
      reference: 'ORDER_CANCEL',
      referenceId: orderId,
    });
  }
}

export async function deductStockForOrder(
  items: { variantId: string; quantity: number }[],
  orderId: string
): Promise<void> {
  const defaultWarehouse = await getDefaultWarehouse();
  if (!defaultWarehouse) return;

  for (const item of items) {
    // Release the reservation
    await adjustStock({
      variantId: item.variantId,
      warehouseId: defaultWarehouse.id,
      type: 'RELEASE',
      quantity: item.quantity,
      reference: 'ORDER_SHIP',
      referenceId: orderId,
    });

    // Deduct actual stock
    await adjustStock({
      variantId: item.variantId,
      warehouseId: defaultWarehouse.id,
      type: 'OUT',
      quantity: item.quantity,
      reference: 'ORDER_SHIP',
      referenceId: orderId,
      note: `Shipped for order ${orderId}`,
    });
  }
}

// ==================== Inventory Valuation ====================

export async function getInventoryValuation(): Promise<{
  totalItems: number;
  totalQuantity: number;
  totalCostValue: number;
  totalRetailValue: number;
}> {
  const { data, error } = await supabaseAdmin
    .from('stock_items')
    .select(`
      quantity,
      variant:product_variants(cost_price, selling_price)
    `);

  if (error) throw error;

  let totalItems = 0;
  let totalQuantity = 0;
  let totalCostValue = 0;
  let totalRetailValue = 0;

  data?.forEach((item: any) => {
    if (item.quantity > 0) {
      totalItems++;
      totalQuantity += item.quantity;
      totalCostValue += item.quantity * Number(item.variant?.cost_price || 0);
      totalRetailValue += item.quantity * Number(item.variant?.selling_price || 0);
    }
  });

  return {
    totalItems,
    totalQuantity,
    totalCostValue,
    totalRetailValue,
  };
}
