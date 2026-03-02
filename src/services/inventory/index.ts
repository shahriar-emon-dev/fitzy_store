// Inventory Service - Business logic for inventory management
import { prisma } from '@/lib/prisma';
import type { StockItem, StockLedgerEntry, Warehouse, PaginatedResponse } from '@/types';

export interface StockFilters {
  warehouseId?: string;
  lowStock?: boolean;
  search?: string;
}

export interface StockAdjustmentInput {
  variantId: string;
  warehouseId: string;
  type: 'IN' | 'OUT' | 'ADJUST' | 'DAMAGE' | 'RETURN';
  quantity: number;
  reference?: string;
  referenceId?: string;
  note?: string;
  adjustedBy?: string;
}

// ==================== Warehouse Management ====================

export async function getWarehouses(): Promise<Warehouse[]> {
  const warehouses = await prisma.warehouse.findMany({
    where: { isActive: true },
    orderBy: { isDefault: 'desc' },
  });

  return warehouses as Warehouse[];
}

export async function getDefaultWarehouse(): Promise<Warehouse | null> {
  const warehouse = await prisma.warehouse.findFirst({
    where: { isDefault: true, isActive: true },
  });

  return warehouse as Warehouse | null;
}

export async function createWarehouse(data: {
  name: string;
  code: string;
  address?: string;
  isDefault?: boolean;
}): Promise<Warehouse> {
  // If setting as default, unset other defaults first
  if (data.isDefault) {
    await prisma.warehouse.updateMany({
      where: { isDefault: true },
      data: { isDefault: false },
    });
  }

  const warehouse = await prisma.warehouse.create({
    data: {
      ...data,
      isActive: true,
    },
  });

  return warehouse as Warehouse;
}

// ==================== Stock Management ====================

export async function getStockItems(
  filters: StockFilters = {},
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<StockItem & { variant: any; product: any }>> {
  const where: any = {};

  if (filters.warehouseId) where.warehouseId = filters.warehouseId;
  
  // For low stock filtering, we need to do post-filtering since Prisma doesn't support column-to-column comparison
  // We'll use a workaround with a reasonable default threshold if lowStock is requested
  if (filters.lowStock) {
    // Filter where quantity <= lowStockThreshold (using a reasonable max for initial filter)
    where.quantity = { lte: 100 }; // Will post-filter on actual threshold
  }

  if (filters.search) {
    where.variant = {
      OR: [
        { sku: { contains: filters.search, mode: 'insensitive' } },
        { product: { name: { contains: filters.search, mode: 'insensitive' } } },
      ],
    };
  }

  const [items, total] = await Promise.all([
    prisma.stockItem.findMany({
      where,
      include: {
        warehouse: true,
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
      orderBy: { quantity: 'asc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.stockItem.count({ where }),
  ]);

  const transformedItems = items.map((item) => ({
    variantId: item.variantId,
    warehouseId: item.warehouseId,
    quantity: item.quantity,
    reservedQty: item.reservedQty,
    availableQty: item.quantity - item.reservedQty,
    lowStockThreshold: item.lowStockThreshold,
    variant: item.variant,
    product: item.variant.product,
    warehouse: item.warehouse,
  }));

  return {
    data: transformedItems,
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

export async function getVariantStock(variantId: string): Promise<number> {
  const aggregate = await prisma.stockItem.aggregate({
    where: { variantId },
    _sum: { quantity: true },
  });

  return aggregate._sum.quantity || 0;
}

export async function getVariantStockByWarehouse(
  variantId: string,
  warehouseId: string
): Promise<StockItem | null> {
  const item = await prisma.stockItem.findUnique({
    where: {
      variantId_warehouseId: { variantId, warehouseId },
    },
  });

  if (!item) return null;

  return {
    variantId: item.variantId,
    warehouseId: item.warehouseId,
    quantity: item.quantity,
    reservedQty: item.reservedQty,
    availableQty: item.quantity - item.reservedQty,
    lowStockThreshold: item.lowStockThreshold,
  };
}

// ==================== Stock Adjustments ====================

export async function adjustStock(input: StockAdjustmentInput): Promise<StockLedgerEntry> {
  const isAddition = ['IN', 'RETURN'].includes(input.type);
  const adjustmentQty = isAddition ? input.quantity : -input.quantity;

  // Update or create stock item
  await prisma.stockItem.upsert({
    where: {
      variantId_warehouseId: {
        variantId: input.variantId,
        warehouseId: input.warehouseId,
      },
    },
    create: {
      variantId: input.variantId,
      warehouseId: input.warehouseId,
      quantity: Math.max(0, adjustmentQty),
      reservedQty: 0,
      lowStockThreshold: 10,
    },
    update: {
      quantity: {
        increment: adjustmentQty,
      },
    },
  });

  // Create ledger entry
  const entry = await prisma.stockLedgerEntry.create({
    data: {
      variantId: input.variantId,
      warehouseId: input.warehouseId,
      type: input.type,
      quantity: input.quantity,
      reference: input.reference,
      referenceId: input.referenceId,
      note: input.note,
      createdBy: input.adjustedBy,
    },
  });

  return {
    id: entry.id,
    variantId: entry.variantId,
    warehouseId: entry.warehouseId,
    type: entry.type as any,
    quantity: entry.quantity,
    reference: entry.reference || undefined,
    referenceId: entry.referenceId || undefined,
    note: entry.note || undefined,
    createdAt: entry.createdAt,
  };
}

export async function reserveStock(
  variantId: string,
  warehouseId: string,
  quantity: number
): Promise<boolean> {
  const item = await prisma.stockItem.findUnique({
    where: {
      variantId_warehouseId: { variantId, warehouseId },
    },
  });

  if (!item || item.quantity - item.reservedQty < quantity) {
    return false;
  }

  await prisma.stockItem.update({
    where: {
      variantId_warehouseId: { variantId, warehouseId },
    },
    data: {
      reservedQty: { increment: quantity },
    },
  });

  return true;
}

export async function releaseStock(
  variantId: string,
  warehouseId: string,
  quantity: number
): Promise<void> {
  await prisma.stockItem.update({
    where: {
      variantId_warehouseId: { variantId, warehouseId },
    },
    data: {
      reservedQty: { decrement: quantity },
    },
  });
}

export async function commitReservedStock(
  variantId: string,
  warehouseId: string,
  quantity: number
): Promise<void> {
  await prisma.stockItem.update({
    where: {
      variantId_warehouseId: { variantId, warehouseId },
    },
    data: {
      quantity: { decrement: quantity },
      reservedQty: { decrement: quantity },
    },
  });

  // Create ledger entry
  await prisma.stockLedgerEntry.create({
    data: {
      variantId,
      warehouseId,
      type: 'OUT',
      quantity,
      reference: 'ORDER',
    },
  });
}

// ==================== Stock Ledger ====================

export async function getStockLedger(
  variantId?: string,
  warehouseId?: string,
  page = 1,
  perPage = 50
): Promise<PaginatedResponse<StockLedgerEntry>> {
  const where: any = {};
  if (variantId) where.variantId = variantId;
  if (warehouseId) where.warehouseId = warehouseId;

  const [entries, total] = await Promise.all([
    prisma.stockLedgerEntry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    prisma.stockLedgerEntry.count({ where }),
  ]);

  return {
    data: entries.map((e) => ({
      id: e.id,
      variantId: e.variantId,
      warehouseId: e.warehouseId,
      type: e.type as any,
      quantity: e.quantity,
      reference: e.reference || undefined,
      referenceId: e.referenceId || undefined,
      note: e.note || undefined,
      createdAt: e.createdAt,
    })),
    meta: {
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
}

// ==================== Low Stock Alerts ====================

export async function getLowStockItems(warehouseId?: string) {
  // Use raw SQL since Prisma doesn't support column-to-column comparison
  // For now, get all items and filter in memory
  const where: any = {};
  if (warehouseId) where.warehouseId = warehouseId;

  const items = await prisma.stockItem.findMany({
    where,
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
      warehouse: true,
    },
    orderBy: { quantity: 'asc' },
    take: 200, // Get more and filter
  });

  // Filter items where quantity <= lowStockThreshold
  const lowStockItems = items.filter(item => item.quantity <= item.lowStockThreshold);

  return lowStockItems.slice(0, 50).map((item) => ({
    variantId: item.variantId,
    warehouseId: item.warehouseId,
    quantity: item.quantity,
    threshold: item.lowStockThreshold,
    variant: item.variant,
    product: item.variant.product,
    warehouse: item.warehouse,
  }));
}

// ==================== Inventory Stats ====================

export async function getInventoryStats(warehouseId?: string) {
  const where: any = {};
  if (warehouseId) where.warehouseId = warehouseId;

  // Get all stock items for calculations
  const stockItems = await prisma.stockItem.findMany({
    where,
    include: {
      variant: {
        select: { costPrice: true },
      },
    },
  });

  // Calculate stats
  const totalItems = stockItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = stockItems.reduce(
    (sum, item) => sum + item.quantity * Number(item.variant.costPrice),
    0
  );
  const lowStockCount = stockItems.filter(
    (item) => item.quantity <= item.lowStockThreshold && item.quantity > 0
  ).length;
  const outOfStockCount = stockItems.filter((item) => item.quantity === 0).length;

  return {
    totalItems,
    totalValue,
    lowStockCount,
    outOfStockCount,
  };
}
