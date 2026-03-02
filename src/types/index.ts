// Core type definitions for Enterprise Ecommerce & ERP System

// ==================== Auth Types ====================
export interface User {
  id: string;
  email: string;
  phone?: string;
  name: string;
  avatar?: string;
  status: UserStatus;
  roles: Role[];
  permissions: string[];
}

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  module: string;
  action: string;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
}

// ==================== Customer Types ====================
export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  status: CustomerStatus;
  riskLevel: RiskLevel;
  totalSpent: number;
  orderCount: number;
  addresses: CustomerAddress[];
  tags: string[];
}

export type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'BLACKLISTED';

export interface CustomerAddress {
  id: string;
  label?: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  zone: ShippingZone;
  postalCode?: string;
  isDefault: boolean;
}

export type ShippingZone = 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';

// ==================== Product Types ====================
export interface Product {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  shortDescription?: string;
  categoryId?: string;
  category?: Category;
  brandId?: string;
  brand?: Brand;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice?: number;
  status: ProductStatus;
  isFeatured: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  attributes: ProductAttribute[];
}

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice?: number;
  weight?: number;
  barcode?: string;
  isDefault: boolean;
  stock: number;
}

export interface ProductImage {
  id: string;
  url: string;
  alt?: string;
  sortOrder: number;
}

export interface ProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  type: 'MANUAL' | 'SMART';
  productCount: number;
}

// ==================== Order Types ====================
export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customer?: Customer;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shippingCost: number;
  discount: number;
  tax: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  items: OrderItem[];
  address?: OrderAddress;
  shipments: Shipment[];
  payments: Payment[];
  tags: string[];
  riskScore: number;
  isFlagged: boolean;
  createdAt: Date;
}

export type OrderStatus = 
  | 'DRAFT' 
  | 'PENDING' 
  | 'CONFIRMED' 
  | 'PROCESSING' 
  | 'PACKED' 
  | 'SHIPPED' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'RETURNED' 
  | 'CANCELLED' 
  | 'RTO';

export type PaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discount: number;
  total: number;
}

export interface OrderAddress {
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  zone: ShippingZone;
  postalCode?: string;
}

// ==================== Payment Types ====================
export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentVerificationStatus;
  transactionId?: string;
  proof?: ManualPaymentProof;
  paidAt?: Date;
}

export type PaymentMethod = 
  | 'COD' 
  | 'BKASH' 
  | 'NAGAD' 
  | 'ROCKET' 
  | 'BANK_TRANSFER' 
  | 'CARD' 
  | 'STORE_CREDIT';

export type PaymentVerificationStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export interface ManualPaymentProof {
  transactionId: string;
  screenshotUrl: string;
  phoneNumber?: string;
  senderName?: string;
}

// ==================== Shipment Types ====================
export interface Shipment {
  id: string;
  orderId: string;
  status: ShipmentStatus;
  trackingNumber?: string;
  carrierName?: string;
  items: ShipmentItem[];
  consignment?: Consignment;
}

export type ShipmentStatus = 
  | 'PENDING' 
  | 'PICKED' 
  | 'IN_TRANSIT' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'RETURNED' 
  | 'CANCELLED';

export interface ShipmentItem {
  orderItemId: string;
  quantity: number;
}

export interface Consignment {
  id: string;
  consignmentId: string;
  trackingCode?: string;
  status: ConsignmentStatus;
  codAmount: number;
  shippingCost: number;
  labelUrl?: string;
  trackingEvents: TrackingEvent[];
}

export type ConsignmentStatus = 
  | 'PENDING' 
  | 'BOOKED' 
  | 'PICKED' 
  | 'IN_TRANSIT' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'PARTIAL_DELIVERY' 
  | 'RETURNED' 
  | 'CANCELLED';

export interface TrackingEvent {
  status: string;
  message?: string;
  location?: string;
  eventAt: Date;
}

// ==================== Cart Types ====================
export interface Cart {
  id: string;
  customerId?: string;
  items: CartItem[];
  couponCode?: string;
  subtotal: number;
  discount: number;
  total: number;
}

export interface CartItem {
  id: string;
  variantId: string;
  variant: ProductVariant;
  product: Product;
  quantity: number;
  unitPrice: number;
  total: number;
}

// ==================== Support Types ====================
export interface SupportTicket {
  id: string;
  ticketNumber: string;
  customerId: string;
  customer: Customer;
  orderId?: string;
  subject: string;
  priority: TicketPriority;
  status: TicketStatus;
  messages: TicketMessage[];
  assignedTo?: User;
}

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'WAITING_CUSTOMER' | 'RESOLVED' | 'CLOSED';

export interface TicketMessage {
  id: string;
  senderId: string;
  senderType: 'customer' | 'agent';
  message: string;
  attachments: Attachment[];
  createdAt: Date;
}

export interface Attachment {
  id: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  fileSize: number;
}

// ==================== Inventory Types ====================
export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address?: string;
  isDefault: boolean;
}

export interface StockItem {
  variantId: string;
  warehouseId: string;
  quantity: number;
  reservedQty: number;
  availableQty: number;
  lowStockThreshold: number;
}

export interface StockLedgerEntry {
  id: string;
  variantId: string;
  warehouseId: string;
  type: StockMovementType;
  quantity: number;
  reference?: string;
  referenceId?: string;
  note?: string;
  createdAt: Date;
}

export type StockMovementType = 'IN' | 'OUT' | 'ADJUST' | 'RESERVE' | 'RELEASE' | 'DAMAGE' | 'RETURN';

// ==================== Procurement Types ====================
export interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  contactPerson?: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplier: Supplier;
  status: POStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  expectedDate?: Date;
}

export type POStatus = 'DRAFT' | 'SENT' | 'CONFIRMED' | 'PARTIAL_RECEIVED' | 'RECEIVED' | 'CANCELLED';

export interface PurchaseOrderItem {
  id: string;
  variantId: string;
  variantSku: string;
  productName: string;
  quantity: number;
  receivedQty: number;
  unitCost: number;
  total: number;
}

// ==================== Marketing Types ====================
export interface Coupon {
  id: string;
  code: string;
  description?: string;
  type: DiscountType;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usageCount: number;
  startsAt?: Date;
  expiresAt?: Date;
  isActive: boolean;
}

export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface FlashSale {
  id: string;
  name: string;
  description?: string;
  startsAt: Date;
  endsAt: Date;
  items: FlashSaleItem[];
  isActive: boolean;
}

export interface FlashSaleItem {
  variantId: string;
  salePrice: number;
  stockLimit?: number;
  soldCount: number;
}

// ==================== Finance Types ====================
export interface IncomeEntry {
  id: string;
  type: string;
  amount: number;
  description?: string;
  date: Date;
}

export interface ExpenseEntry {
  id: string;
  categoryId: string;
  category: ExpenseCategory;
  amount: number;
  description?: string;
  vendorName?: string;
  date: Date;
}

export interface ExpenseCategory {
  id: string;
  name: string;
}

// ==================== Dashboard Types ====================
export interface DashboardKPIs {
  todaySales: number;
  todayOrders: number;
  monthSales: number;
  monthOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  rtoOrders: number;
  codDue: number;
  codCollected: number;
  netProfit: number;
  lowStockProducts: number;
  highRiskOrders: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
}

// ==================== API Types ====================
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}
