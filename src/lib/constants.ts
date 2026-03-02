// Constants and enums for the Enterprise Ecommerce & ERP System

// ==================== Order Status ====================
export const ORDER_STATUSES = {
  DRAFT: 'DRAFT',
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  PROCESSING: 'PROCESSING',
  PACKED: 'PACKED',
  SHIPPED: 'SHIPPED',
  OUT_FOR_DELIVERY: 'OUT_FOR_DELIVERY',
  DELIVERED: 'DELIVERED',
  RETURNED: 'RETURNED',
  CANCELLED: 'CANCELLED',
  RTO: 'RTO',
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
  RTO: 'Return to Origin',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  DRAFT: 'gray',
  PENDING: 'yellow',
  CONFIRMED: 'blue',
  PROCESSING: 'indigo',
  PACKED: 'purple',
  SHIPPED: 'cyan',
  OUT_FOR_DELIVERY: 'teal',
  DELIVERED: 'green',
  RETURNED: 'orange',
  CANCELLED: 'red',
  RTO: 'red',
};

// Valid status transitions
export const ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['PENDING', 'CANCELLED'],
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'RTO'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'RTO'],
  DELIVERED: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
  RTO: [],
};

// ==================== Payment Status ====================
export const PAYMENT_STATUSES = {
  UNPAID: 'UNPAID',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID',
  REFUNDED: 'REFUNDED',
} as const;

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: 'Unpaid',
  PARTIAL: 'Partially Paid',
  PAID: 'Paid',
  REFUNDED: 'Refunded',
};

export const PAYMENT_STATUS_COLORS: Record<string, string> = {
  UNPAID: 'red',
  PARTIAL: 'yellow',
  PAID: 'green',
  REFUNDED: 'gray',
};

// ==================== Payment Methods ====================
export const PAYMENT_METHODS = {
  COD: 'COD',
  BKASH: 'BKASH',
  NAGAD: 'NAGAD',
  ROCKET: 'ROCKET',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CARD: 'CARD',
  STORE_CREDIT: 'STORE_CREDIT',
} as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: 'Cash on Delivery',
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  BANK_TRANSFER: 'Bank Transfer',
  CARD: 'Card Payment',
  STORE_CREDIT: 'Store Credit',
};

// ==================== Shipping Zones ====================
export const SHIPPING_ZONES = {
  INSIDE_DHAKA: 'INSIDE_DHAKA',
  OUTSIDE_DHAKA: 'OUTSIDE_DHAKA',
  EXPRESS: 'EXPRESS',
} as const;

export const SHIPPING_ZONE_LABELS: Record<string, string> = {
  INSIDE_DHAKA: 'Inside Dhaka',
  OUTSIDE_DHAKA: 'Outside Dhaka',
  EXPRESS: 'Express Delivery',
};

export const DEFAULT_SHIPPING_RATES: Record<string, number> = {
  INSIDE_DHAKA: 60,
  OUTSIDE_DHAKA: 120,
  EXPRESS: 150,
};

// ==================== Product Status ====================
export const PRODUCT_STATUSES = {
  DRAFT: 'DRAFT',
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
} as const;

export const PRODUCT_STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  ACTIVE: 'Active',
  ARCHIVED: 'Archived',
};

// ==================== Customer Status ====================
export const CUSTOMER_STATUSES = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
} as const;

export const RISK_LEVELS = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  BLACKLISTED: 'BLACKLISTED',
} as const;

export const RISK_LEVEL_LABELS: Record<string, string> = {
  LOW: 'Low Risk',
  MEDIUM: 'Medium Risk',
  HIGH: 'High Risk',
  BLACKLISTED: 'Blacklisted',
};

export const RISK_LEVEL_COLORS: Record<string, string> = {
  LOW: 'green',
  MEDIUM: 'yellow',
  HIGH: 'orange',
  BLACKLISTED: 'red',
};

// ==================== Ticket Status ====================
export const TICKET_STATUSES = {
  OPEN: 'OPEN',
  IN_PROGRESS: 'IN_PROGRESS',
  WAITING_CUSTOMER: 'WAITING_CUSTOMER',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;

export const TICKET_STATUS_LABELS: Record<string, string> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  WAITING_CUSTOMER: 'Waiting for Customer',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

export const TICKET_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export const TICKET_PRIORITY_LABELS: Record<string, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

// ==================== User Roles ====================
export const USER_ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  ACCOUNTANT: 'Accountant',
  SUPPORT: 'Support',
  WAREHOUSE: 'Warehouse',
  MARKETING: 'Marketing',
} as const;

// ==================== Permission Modules ====================
export const PERMISSION_MODULES = {
  ORDERS: 'orders',
  PRODUCTS: 'products',
  INVENTORY: 'inventory',
  PROCUREMENT: 'procurement',
  CUSTOMERS: 'customers',
  PAYMENTS: 'payments',
  FRAUD: 'fraud',
  COURIER: 'courier',
  FINANCE: 'finance',
  MARKETING: 'marketing',
  CUSTOMIZATION: 'customization',
  SUPPORT: 'support',
  MESSAGING: 'messaging',
  POS: 'pos',
  REPORTS: 'reports',
  SETTINGS: 'settings',
  ROLES: 'roles',
  AUDIT: 'audit',
} as const;

export const PERMISSION_ACTIONS = {
  READ: 'read',
  WRITE: 'write',
  DELETE: 'delete',
  MANAGE: 'manage',
  APPROVE: 'approve',
  REJECT: 'reject',
  EXPORT: 'export',
  BULK: 'bulk',
} as const;

// ==================== Pagination ====================
export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// ==================== File Upload ====================
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

// ==================== Date Formats ====================
export const DATE_FORMAT = 'dd MMM yyyy';
export const DATE_TIME_FORMAT = 'dd MMM yyyy, HH:mm';
export const DATE_API_FORMAT = 'yyyy-MM-dd';

// ==================== Currency ====================
export const DEFAULT_CURRENCY = 'BDT';
export const CURRENCY_SYMBOL = '৳';
