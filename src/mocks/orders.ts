// Mock Orders Data
import { MockOrder, MockAddress, MockCustomer, MockNotification, ShippingOption, PaymentMethod } from './types';

export const shippingOptions: ShippingOption[] = [
  { id: 'ship-1', name: 'Inside Dhaka', price: 60, estimatedDays: '1-2 days', zone: 'INSIDE_DHAKA' },
  { id: 'ship-2', name: 'Outside Dhaka', price: 120, estimatedDays: '3-5 days', zone: 'OUTSIDE_DHAKA' },
  { id: 'ship-3', name: 'Express (Dhaka)', price: 150, estimatedDays: 'Same day', zone: 'EXPRESS' },
];

export const paymentMethods: PaymentMethod[] = [
  { 
    id: 'pay-1', 
    name: 'Cash on Delivery', 
    type: 'COD', 
    icon: '💵', 
    description: 'Pay when you receive your order' 
  },
  { 
    id: 'pay-2', 
    name: 'bKash', 
    type: 'BKASH', 
    icon: '📱', 
    description: 'Send money to our bKash number',
    accountNumber: '01700-000000'
  },
  { 
    id: 'pay-3', 
    name: 'Nagad', 
    type: 'NAGAD', 
    icon: '📱', 
    description: 'Send money to our Nagad number',
    accountNumber: '01800-000000'
  },
  { 
    id: 'pay-4', 
    name: 'Rocket', 
    type: 'ROCKET', 
    icon: '📱', 
    description: 'Send money to our Rocket number',
    accountNumber: '01900-000000'
  },
];

export const mockAddresses: MockAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Rahim Ahmed',
    phone: '01712345678',
    address: 'House 12, Road 5, Block C, Mirpur-10',
    area: 'Mirpur',
    city: 'Dhaka',
    zone: 'INSIDE_DHAKA',
    postalCode: '1216',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Office',
    name: 'Rahim Ahmed',
    phone: '01712345678',
    address: 'Suite 501, Building A, Gulshan Avenue',
    area: 'Gulshan',
    city: 'Dhaka',
    zone: 'INSIDE_DHAKA',
    postalCode: '1212',
    isDefault: false,
  },
];

export const mockCustomer: MockCustomer = {
  id: 'cust-001',
  authUserId: 'auth-001',
  name: 'Rahim Ahmed',
  phone: '01712345678',
  email: 'rahim@example.com',
  avatar: null,
  addresses: mockAddresses,
  totalSpent: 15680,
  orderCount: 8,
  createdAt: '2025-06-15T10:00:00Z',
};

export const mockOrders: MockOrder[] = [
  {
    id: 'ord-001',
    orderNumber: 'FTZ-20260225-001',
    status: 'DELIVERED',
    paymentStatus: 'PAID',
    paymentMethod: 'COD',
    items: [
      {
        id: 'oi-1',
        productId: 'p1',
        productName: 'Premium Cotton T-Shirt',
        variantName: 'Black - M',
        sku: 'MTS-001-BLK-M',
        imageUrl: null,
        unitPrice: 799,
        quantity: 2,
        total: 1598,
      },
      {
        id: 'oi-2',
        productId: 'p7',
        productName: 'Leather Wallet Classic',
        variantName: 'Brown',
        sku: 'ACC-001-BRN',
        imageUrl: null,
        unitPrice: 999,
        quantity: 1,
        total: 999,
      },
    ],
    shippingAddress: mockAddresses[0],
    subtotal: 2597,
    shippingCost: 60,
    discount: 0,
    total: 2657,
    note: null,
    trackingNumber: 'STEX123456789',
    courierName: 'Steadfast',
    estimatedDelivery: '2026-02-20',
    timeline: [
      { id: 't1', status: 'Order Placed', description: 'Your order has been placed successfully', timestamp: '2026-02-18T10:30:00Z' },
      { id: 't2', status: 'Confirmed', description: 'Order confirmed and being prepared', timestamp: '2026-02-18T11:00:00Z' },
      { id: 't3', status: 'Processing', description: 'Order is being packed', timestamp: '2026-02-18T14:00:00Z' },
      { id: 't4', status: 'Shipped', description: 'Order handed to courier', timestamp: '2026-02-19T09:00:00Z' },
      { id: 't5', status: 'Delivered', description: 'Order delivered successfully', timestamp: '2026-02-20T15:30:00Z' },
    ],
    createdAt: '2026-02-18T10:30:00Z',
    updatedAt: '2026-02-20T15:30:00Z',
  },
  {
    id: 'ord-002',
    orderNumber: 'FTZ-20260223-002',
    status: 'SHIPPED',
    paymentStatus: 'PAID',
    paymentMethod: 'BKASH',
    items: [
      {
        id: 'oi-3',
        productId: 'p3',
        productName: 'Wireless Earbuds Pro',
        variantName: 'White',
        sku: 'ELC-001-WHT',
        imageUrl: null,
        unitPrice: 2499,
        quantity: 1,
        total: 2499,
      },
    ],
    shippingAddress: mockAddresses[1],
    subtotal: 2499,
    shippingCost: 60,
    discount: 200,
    total: 2359,
    note: 'Please call before delivery',
    trackingNumber: 'STEX987654321',
    courierName: 'Steadfast',
    estimatedDelivery: '2026-02-25',
    timeline: [
      { id: 't6', status: 'Order Placed', description: 'Your order has been placed successfully', timestamp: '2026-02-23T14:00:00Z' },
      { id: 't7', status: 'Payment Verified', description: 'bKash payment verified', timestamp: '2026-02-23T14:30:00Z' },
      { id: 't8', status: 'Processing', description: 'Order is being packed', timestamp: '2026-02-23T16:00:00Z' },
      { id: 't9', status: 'Shipped', description: 'Order handed to courier', timestamp: '2026-02-24T10:00:00Z' },
    ],
    createdAt: '2026-02-23T14:00:00Z',
    updatedAt: '2026-02-24T10:00:00Z',
  },
  {
    id: 'ord-003',
    orderNumber: 'FTZ-20260225-003',
    status: 'PROCESSING',
    paymentStatus: 'PENDING',
    paymentMethod: 'NAGAD',
    items: [
      {
        id: 'oi-4',
        productId: 'p4',
        productName: 'Smart Watch Series 5',
        variantName: 'Black',
        sku: 'ELC-002-BLK',
        imageUrl: null,
        unitPrice: 5999,
        quantity: 1,
        total: 5999,
      },
      {
        id: 'oi-5',
        productId: 'p9',
        productName: 'Power Bank 20000mAh',
        variantName: 'Black',
        sku: 'ELC-004-BLK',
        imageUrl: null,
        unitPrice: 1299,
        quantity: 1,
        total: 1299,
      },
    ],
    shippingAddress: mockAddresses[0],
    subtotal: 7298,
    shippingCost: 60,
    discount: 500,
    total: 6858,
    note: null,
    trackingNumber: null,
    courierName: null,
    estimatedDelivery: '2026-02-27',
    timeline: [
      { id: 't10', status: 'Order Placed', description: 'Your order has been placed successfully', timestamp: '2026-02-25T09:00:00Z' },
      { id: 't11', status: 'Pending Payment', description: 'Waiting for payment verification', timestamp: '2026-02-25T09:00:00Z' },
    ],
    createdAt: '2026-02-25T09:00:00Z',
    updatedAt: '2026-02-25T09:00:00Z',
  },
  {
    id: 'ord-004',
    orderNumber: 'FTZ-20260210-004',
    status: 'CANCELLED',
    paymentStatus: 'REFUNDED',
    paymentMethod: 'BKASH',
    items: [
      {
        id: 'oi-6',
        productId: 'p6',
        productName: 'Sports Running Shoes',
        variantName: 'Red/Black - 42',
        sku: 'SPT-001-RB-42',
        imageUrl: null,
        unitPrice: 3999,
        quantity: 1,
        total: 3999,
      },
    ],
    shippingAddress: mockAddresses[0],
    subtotal: 3999,
    shippingCost: 60,
    discount: 0,
    total: 4059,
    note: null,
    trackingNumber: null,
    courierName: null,
    estimatedDelivery: null,
    timeline: [
      { id: 't12', status: 'Order Placed', description: 'Your order has been placed successfully', timestamp: '2026-02-10T11:00:00Z' },
      { id: 't13', status: 'Payment Verified', description: 'bKash payment verified', timestamp: '2026-02-10T11:30:00Z' },
      { id: 't14', status: 'Cancelled', description: 'Order cancelled - Item out of stock', timestamp: '2026-02-10T14:00:00Z' },
      { id: 't15', status: 'Refunded', description: 'Refund processed to bKash', timestamp: '2026-02-11T10:00:00Z' },
    ],
    createdAt: '2026-02-10T11:00:00Z',
    updatedAt: '2026-02-11T10:00:00Z',
  },
];

export const mockNotifications: MockNotification[] = [
  {
    id: 'notif-1',
    type: 'ORDER',
    title: 'Order Shipped!',
    message: 'Your order FTZ-20260223-002 has been shipped. Track it now!',
    link: '/orders/ord-002',
    isRead: false,
    createdAt: '2026-02-24T10:00:00Z',
  },
  {
    id: 'notif-2',
    type: 'PROMO',
    title: 'Flash Sale Alert! ⚡',
    message: 'Up to 40% off on electronics. Limited time only!',
    link: '/products?flashSale=true',
    isRead: false,
    createdAt: '2026-02-25T08:00:00Z',
  },
  {
    id: 'notif-3',
    type: 'ORDER',
    title: 'Order Delivered',
    message: 'Your order FTZ-20260225-001 has been delivered. Leave a review!',
    link: '/orders/ord-001',
    isRead: true,
    createdAt: '2026-02-20T15:30:00Z',
  },
  {
    id: 'notif-4',
    type: 'SYSTEM',
    title: 'Welcome to Fitzy!',
    message: 'Thank you for joining us. Enjoy ৳100 off on your first order!',
    link: null,
    isRead: true,
    createdAt: '2025-06-15T10:00:00Z',
  },
];

// Helper functions
export function getOrderById(id: string): MockOrder | undefined {
  return mockOrders.find(o => o.id === id);
}

export function getOrderByNumber(orderNumber: string): MockOrder | undefined {
  return mockOrders.find(o => o.orderNumber === orderNumber);
}

export function getCustomerOrders(): MockOrder[] {
  return mockOrders.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getUnreadNotificationCount(): number {
  return mockNotifications.filter(n => !n.isRead).length;
}

export function generateOrderNumber(): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `FTZ-${dateStr}-${random}`;
}

export function getShippingCost(zone: 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' | 'EXPRESS'): number {
  const option = shippingOptions.find(o => o.zone === zone);
  return option?.price || 60;
}
