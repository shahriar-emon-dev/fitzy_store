// Mock Data Types for Storefront

export interface MockProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription: string;
  categoryId: string;
  categoryName: string;
  brandId: string;
  brandName: string;
  costPrice: number;
  sellingPrice: number;
  compareAtPrice: number | null;
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  isFeatured: boolean;
  isFlashSale: boolean;
  flashSaleEndTime?: string;
  discount: number;
  images: MockProductImage[];
  variants: MockProductVariant[];
  attributes: MockProductAttribute[];
  stock: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  deliveryEta: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MockProductImage {
  id: string;
  url: string;
  alt: string;
  position: number;
}

export interface MockProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  sellingPrice: number;
  compareAtPrice: number | null;
  stock: number;
  isDefault: boolean;
  options: Record<string, string>;
}

export interface MockProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface MockCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  parentId: string | null;
  imageUrl: string | null;
  productCount: number;
  isActive: boolean;
  icon: string;
}

export interface MockBrand {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  isActive: boolean;
}

export interface MockCartItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  compareAtPrice: number | null;
  quantity: number;
  stock: number;
}

export interface MockWishlistItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
  price: number;
  compareAtPrice: number | null;
  inStock: boolean;
  addedAt: string;
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMethod: 'COD' | 'BKASH' | 'NAGAD' | 'ROCKET';
  items: MockOrderItem[];
  shippingAddress: MockAddress;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  note: string | null;
  trackingNumber: string | null;
  courierName: string | null;
  estimatedDelivery: string | null;
  timeline: MockOrderTimeline[];
  createdAt: string;
  updatedAt: string;
}

export interface MockOrderItem {
  id: string;
  productId: string;
  productName: string;
  variantName: string;
  sku: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface MockOrderTimeline {
  id: string;
  status: string;
  description: string;
  timestamp: string;
}

export interface MockAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA';
  postalCode: string | null;
  isDefault: boolean;
}

export interface MockCustomer {
  id: string;
  authUserId: string | null;
  name: string;
  phone: string;
  email: string | null;
  avatar: string | null;
  addresses: MockAddress[];
  totalSpent: number;
  orderCount: number;
  createdAt: string;
}

export interface MockReview {
  id: string;
  productId: string;
  customerId: string;
  customerName: string;
  customerAvatar: string | null;
  rating: number;
  title: string;
  content: string;
  images: string[];
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
}

export interface MockBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  mobileImageUrl: string | null;
  link: string;
  cta: string;
  position: number;
  isActive: boolean;
}

export interface MockPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
}

export interface MockNotification {
  id: string;
  type: 'ORDER' | 'PROMO' | 'SYSTEM';
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  estimatedDays: string;
  zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS';
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'COD' | 'BKASH' | 'NAGAD' | 'ROCKET';
  icon: string;
  description: string;
  accountNumber?: string;
}

export interface MockCollection {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  bannerUrl: string | null;
  productIds: string[];
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
}
