// Mock Reviews Data
import { MockReview } from './types';

export const mockReviews: MockReview[] = [
  // Reviews for Premium Cotton T-Shirt (p1)
  {
    id: 'r1',
    productId: 'p1',
    customerId: 'cust1',
    customerName: 'Rahim Ahmed',
    customerAvatar: null,
    rating: 5,
    title: 'Best T-shirt I\'ve bought!',
    content: 'The quality is amazing. Soft cotton, perfect fit, and the color hasn\'t faded after multiple washes. Highly recommended!',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 24,
    createdAt: '2026-02-10T10:00:00Z',
  },
  {
    id: 'r2',
    productId: 'p1',
    customerId: 'cust2',
    customerName: 'Fatima Begum',
    customerAvatar: null,
    rating: 4,
    title: 'Good quality, slightly tight',
    content: 'Great fabric quality but runs a bit small. I suggest ordering one size up. Otherwise, perfect for daily wear.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 15,
    createdAt: '2026-02-08T14:30:00Z',
  },
  {
    id: 'r3',
    productId: 'p1',
    customerId: 'cust3',
    customerName: 'Karim Hossain',
    customerAvatar: null,
    rating: 5,
    title: 'Perfect everyday T-shirt',
    content: 'Bought 3 different colors. All are excellent. The cotton feels premium and it\'s very comfortable.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 18,
    createdAt: '2026-02-05T09:15:00Z',
  },
  {
    id: 'r4',
    productId: 'p1',
    customerId: 'cust4',
    customerName: 'Nasreen Akter',
    customerAvatar: null,
    rating: 4,
    title: 'Nice shirt, fast delivery',
    content: 'Received within 2 days in Dhaka. The shirt is comfortable and looks great. Will buy more.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 8,
    createdAt: '2026-02-01T16:45:00Z',
  },
  // Reviews for Wireless Earbuds Pro (p3)
  {
    id: 'r5',
    productId: 'p3',
    customerId: 'cust5',
    customerName: 'Imran Khan',
    customerAvatar: null,
    rating: 5,
    title: 'Amazing sound quality!',
    content: 'The ANC is incredible for this price. Battery lasts as advertised. Very comfortable for long use. Best earbuds under 3000 taka.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 45,
    createdAt: '2026-02-15T11:00:00Z',
  },
  {
    id: 'r6',
    productId: 'p3',
    customerId: 'cust6',
    customerName: 'Sabrina Islam',
    customerAvatar: null,
    rating: 5,
    title: 'Worth every penny',
    content: 'Crystal clear calls, great bass, and the case charges so fast. Using it for gym and commute daily.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 32,
    createdAt: '2026-02-12T08:30:00Z',
  },
  {
    id: 'r7',
    productId: 'p3',
    customerId: 'cust7',
    customerName: 'Rafiq Uddin',
    customerAvatar: null,
    rating: 4,
    title: 'Great earbuds, minor issue',
    content: 'Sound quality is excellent. Only issue is the touch controls are a bit sensitive. Otherwise perfect.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 12,
    createdAt: '2026-02-08T19:20:00Z',
  },
  // Reviews for Smart Watch Series 5 (p4)
  {
    id: 'r8',
    productId: 'p4',
    customerId: 'cust8',
    customerName: 'Tanvir Rahman',
    customerAvatar: null,
    rating: 5,
    title: 'Best smartwatch for fitness',
    content: 'GPS accuracy is spot on. Heart rate monitoring works great. Love the always-on display. Battery easily lasts a week.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 56,
    createdAt: '2026-02-18T10:00:00Z',
  },
  {
    id: 'r9',
    productId: 'p4',
    customerId: 'cust9',
    customerName: 'Maliha Chowdhury',
    customerAvatar: null,
    rating: 4,
    title: 'Good watch, great features',
    content: 'Using it for 3 weeks now. All health features work well. The app could be better but overall satisfied.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 28,
    createdAt: '2026-02-14T15:45:00Z',
  },
  // Reviews for Sports Running Shoes (p6)
  {
    id: 'r10',
    productId: 'p6',
    customerId: 'cust10',
    customerName: 'Shakib Hasan',
    customerAvatar: null,
    rating: 5,
    title: 'Perfect for running!',
    content: 'Super comfortable and lightweight. Ran a half marathon in these. No blisters, great cushioning. Highly recommend!',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 67,
    createdAt: '2026-02-20T07:30:00Z',
  },
  {
    id: 'r11',
    productId: 'p6',
    customerId: 'cust11',
    customerName: 'Nadia Sultana',
    customerAvatar: null,
    rating: 4,
    title: 'Great shoes, true to size',
    content: 'Very comfortable for daily running. The mesh keeps feet cool. Looks stylish too. Only wish there were more color options.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 23,
    createdAt: '2026-02-16T12:15:00Z',
  },
  // Reviews for Summer Floral Dress (p5)
  {
    id: 'r12',
    productId: 'p5',
    customerId: 'cust12',
    customerName: 'Parveen Akhter',
    customerAvatar: null,
    rating: 5,
    title: 'Beautiful dress!',
    content: 'The print is gorgeous and the fabric flows beautifully. Perfect for summer parties. Got so many compliments!',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 34,
    createdAt: '2026-02-19T14:00:00Z',
  },
  {
    id: 'r13',
    productId: 'p5',
    customerId: 'cust13',
    customerName: 'Sharmeen Islam',
    customerAvatar: null,
    rating: 5,
    title: 'Exceeded expectations',
    content: 'Looks even better in person than the photos. The quality is excellent for the price. Will definitely buy more.',
    images: [],
    isVerifiedPurchase: true,
    helpfulCount: 29,
    createdAt: '2026-02-15T09:30:00Z',
  },
];

// Helper functions
export function getReviewsByProductId(productId: string): MockReview[] {
  return mockReviews.filter(r => r.productId === productId);
}

export function getAverageRating(productId: string): { rating: number; count: number } {
  const reviews = getReviewsByProductId(productId);
  if (reviews.length === 0) return { rating: 0, count: 0 };
  
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    rating: Math.round((sum / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}

export function getRatingBreakdown(productId: string): Record<number, number> {
  const reviews = getReviewsByProductId(productId);
  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  
  reviews.forEach(r => {
    breakdown[r.rating]++;
  });
  
  return breakdown;
}
