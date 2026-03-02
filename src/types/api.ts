// API types and enums for Enterprise Ecommerce & ERP System

// ==================== Auth API ====================
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string;
    avatar?: string;
  };
  token: string;
  expiresAt: string;
}

export interface RegisterRequest {
  name: string;
  phone: string;
  email?: string;
  password: string;
}

export interface OTPLoginRequest {
  phone: string;
  otp: string;
}

export interface RequestOTPRequest {
  phone: string;
}

// ==================== Store API ====================
export interface ProductListParams {
  page?: number;
  perPage?: number;
  categoryId?: string;
  brandId?: string;
  collectionId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'name' | 'price' | 'createdAt' | 'popularity';
  sortOrder?: 'asc' | 'desc';
  search?: string;
  inStock?: boolean;
}

export interface AddToCartRequest {
  variantId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface CheckoutRequest {
  // Customer info (for guest)
  name?: string;
  phone?: string;
  email?: string;
  
  // Shipping
  addressId?: string;
  shippingAddress?: {
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: string;
    postalCode?: string;
  };
  
  // Payment
  paymentMethod: string;
  
  // Optional
  couponCode?: string;
  customerNote?: string;
  
  // UTM tracking
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface ManualPaymentProofRequest {
  orderId: string;
  paymentMethod: string;
  transactionId: string;
  screenshot: File;
  phoneNumber?: string;
  senderName?: string;
}

export interface ReviewRequest {
  productId: string;
  rating: number;
  title?: string;
  comment?: string;
  images?: File[];
}

// ==================== Admin Order API ====================
export interface OrderListParams {
  page?: number;
  perPage?: number;
  status?: string;
  paymentStatus?: string;
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  isFlagged?: boolean;
  tags?: string[];
}

export interface CreateOrderRequest {
  customerId?: string;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  items: {
    variantId: string;
    quantity: number;
    unitPrice?: number;
  }[];
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    zone: string;
    postalCode?: string;
  };
  shippingMethod?: string;
  paymentMethod?: string;
  couponCode?: string;
  customerNote?: string;
  internalNote?: string;
}

export interface UpdateOrderRequest {
  status?: string;
  paymentStatus?: string;
  internalNote?: string;
  tags?: string[];
}

export interface OrderStatusTransitionRequest {
  status: string;
  note?: string;
}

export interface BulkOrderActionRequest {
  orderIds: string[];
  action: 'confirm' | 'cancel' | 'print_invoice' | 'print_label' | 'book_courier';
}

// ==================== Admin Product API ====================
export interface ProductListAdminParams extends ProductListParams {
  status?: string;
  hasLowStock?: boolean;
}

export interface CreateProductRequest {
  name: string;
  slug?: string;
  sku?: string;
  description?: string;
  shortDescription?: string;
  categoryId?: string;
  brandId?: string;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice?: number;
  status?: string;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  variants?: {
    sku: string;
    name: string;
    costPrice: number;
    sellingPrice: number;
    compareAtPrice?: number;
    weight?: number;
    barcode?: string;
    isDefault?: boolean;
  }[];
  attributes?: {
    name: string;
    value: string;
  }[];
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {}

// ==================== Admin Inventory API ====================
export interface StockAdjustmentRequest {
  variantId: string;
  warehouseId: string;
  type: 'IN' | 'OUT' | 'ADJUST' | 'DAMAGE';
  quantity: number;
  note?: string;
}

export interface StockLedgerParams {
  variantId?: string;
  warehouseId?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

// ==================== Admin Payment API ====================
export interface PaymentQueueParams {
  status?: string;
  method?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

export interface PaymentApproveRequest {
  note?: string;
}

export interface PaymentRejectRequest {
  reason: string;
}

export interface CreateRefundRequest {
  orderId: string;
  amount: number;
  reason?: string;
  refundToWallet?: boolean;
}

// ==================== Admin Courier API ====================
export interface BookCourierRequest {
  orderId: string;
  providerId?: string;
}

export interface BulkBookCourierRequest {
  orderIds: string[];
  providerId?: string;
}

export interface ConsignmentListParams {
  status?: string;
  providerId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

// ==================== Admin Fraud API ====================
export interface FraudQueueParams {
  status?: string;
  minScore?: number;
  page?: number;
  perPage?: number;
}

export interface BlacklistRequest {
  type: 'PHONE' | 'ADDRESS' | 'DEVICE' | 'IP';
  value: string;
  reason?: string;
}

export interface FraudRuleRequest {
  name: string;
  condition: Record<string, any>;
  scoreImpact: number;
  isActive?: boolean;
}

// ==================== Admin Support API ====================
export interface TicketListParams {
  status?: string;
  priority?: string;
  assignedTo?: string;
  customerId?: string;
  orderId?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

export interface CreateTicketRequest {
  customerId: string;
  orderId?: string;
  subject: string;
  message: string;
  priority?: string;
}

export interface TicketMessageRequest {
  message: string;
  attachments?: File[];
}

export interface AssignTicketRequest {
  userId: string;
}

// ==================== Admin Messaging API ====================
export interface ThreadListParams {
  status?: string;
  customerId?: string;
  orderId?: string;
  page?: number;
  perPage?: number;
}

export interface SendMessageRequest {
  content: string;
  attachments?: File[];
}

export interface ReplyTemplateRequest {
  name: string;
  content: string;
  variables?: string[];
  category?: string;
}

// ==================== Admin Marketing API ====================
export interface CouponRequest {
  code: string;
  description?: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  perCustomerLimit?: number;
  startsAt?: string;
  expiresAt?: string;
  isActive?: boolean;
  rules?: {
    ruleType: string;
    ruleValue: string;
  }[];
}

export interface FlashSaleRequest {
  name: string;
  description?: string;
  startsAt: string;
  endsAt: string;
  items: {
    variantId: string;
    salePrice: number;
    stockLimit?: number;
  }[];
}

// ==================== Admin Finance API ====================
export interface IncomeEntryRequest {
  type: string;
  amount: number;
  description?: string;
  referenceId?: string;
  date?: string;
}

export interface ExpenseEntryRequest {
  categoryId: string;
  amount: number;
  description?: string;
  vendorName?: string;
  referenceId?: string;
  date?: string;
}

export interface ReconciliationParams {
  courierProvider?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  perPage?: number;
}

// ==================== Admin Settings API ====================
export interface GeneralSettingsRequest {
  storeName?: string;
  storeEmail?: string;
  storePhone?: string;
  storeAddress?: string;
  currency?: string;
  timezone?: string;
  orderPrefix?: string;
  invoicePrefix?: string;
}

export interface ShippingSettingsRequest {
  zones: {
    zone: string;
    rate: number;
    freeAbove?: number;
  }[];
  defaultZone?: string;
}

export interface PaymentSettingsRequest {
  enabledMethods: string[];
  codConfig?: {
    enabled: boolean;
    minAmount?: number;
    maxAmount?: number;
    excludedZones?: string[];
  };
  bkashConfig?: {
    merchantNumber: string;
    instructions?: string;
  };
  nagadConfig?: {
    merchantNumber: string;
    instructions?: string;
  };
}

export interface RoleRequest {
  name: string;
  description?: string;
  permissions: string[];
}

// ==================== Admin Reports API ====================
export interface ReportParams {
  dateFrom: string;
  dateTo: string;
  groupBy?: 'day' | 'week' | 'month';
}

export interface SalesReportParams extends ReportParams {
  categoryId?: string;
  productId?: string;
}

export interface InventoryReportParams {
  warehouseId?: string;
  categoryId?: string;
  lowStockOnly?: boolean;
}

export interface CourierReportParams extends ReportParams {
  providerId?: string;
}

// ==================== Admin POS API ====================
export interface OpenPOSSessionRequest {
  warehouseId: string;
  openingCash: number;
}

export interface ClosePOSSessionRequest {
  closingCash: number;
}

export interface CreatePOSSaleRequest {
  items: {
    variantSku: string;
    quantity: number;
    discount?: number;
  }[];
  payments: {
    method: string;
    amount: number;
  }[];
  customerName?: string;
  customerPhone?: string;
  discount?: number;
  note?: string;
}

// ==================== Notification API ====================
export interface NotificationParams {
  unreadOnly?: boolean;
  type?: string;
  page?: number;
  perPage?: number;
}

export interface MarkAsReadRequest {
  notificationIds: string[];
}

export interface PushSubscribeRequest {
  endpoint: string;
  p256dh: string;
  auth: string;
}

// ==================== Content API ====================
export interface BannerRequest {
  title?: string;
  imageUrl: string;
  link?: string;
  position?: string;
  sortOrder?: number;
  isActive?: boolean;
  startsAt?: string;
  endsAt?: string;
}

export interface MenuRequest {
  name: string;
  location: string;
  items: {
    title: string;
    url?: string;
    type?: string;
    target?: string;
    sortOrder?: number;
    children?: MenuRequest['items'];
  }[];
}

export interface CMSPageRequest {
  title: string;
  slug?: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  isPublished?: boolean;
}
