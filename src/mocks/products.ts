// Mock Products Data
import { MockProduct, MockCategory, MockBrand, MockCollection } from './types';

export const mockBrands: MockBrand[] = [
  { id: 'b1', name: 'Nike', slug: 'nike', logoUrl: null, isActive: true },
  { id: 'b2', name: 'Adidas', slug: 'adidas', logoUrl: null, isActive: true },
  { id: 'b3', name: 'Samsung', slug: 'samsung', logoUrl: null, isActive: true },
  { id: 'b4', name: 'Apple', slug: 'apple', logoUrl: null, isActive: true },
  { id: 'b5', name: 'Xiaomi', slug: 'xiaomi', logoUrl: null, isActive: true },
  { id: 'b6', name: 'H&M', slug: 'h-m', logoUrl: null, isActive: true },
  { id: 'b7', name: 'Zara', slug: 'zara', logoUrl: null, isActive: true },
  { id: 'b8', name: 'Puma', slug: 'puma', logoUrl: null, isActive: true },
];

export const mockCategories: MockCategory[] = [
  { id: 'c1', name: 'Men', slug: 'men', description: 'Men\'s Fashion & Apparel', parentId: null, imageUrl: null, productCount: 156, isActive: true, icon: '👔' },
  { id: 'c2', name: 'Women', slug: 'women', description: 'Women\'s Fashion & Apparel', parentId: null, imageUrl: null, productCount: 234, isActive: true, icon: '👗' },
  { id: 'c3', name: 'Electronics', slug: 'electronics', description: 'Gadgets & Electronics', parentId: null, imageUrl: null, productCount: 89, isActive: true, icon: '📱' },
  { id: 'c4', name: 'Home & Living', slug: 'home-living', description: 'Home Decor & Furniture', parentId: null, imageUrl: null, productCount: 145, isActive: true, icon: '🏠' },
  { id: 'c5', name: 'Beauty', slug: 'beauty', description: 'Beauty & Personal Care', parentId: null, imageUrl: null, productCount: 78, isActive: true, icon: '💄' },
  { id: 'c6', name: 'Sports', slug: 'sports', description: 'Sports & Fitness', parentId: null, imageUrl: null, productCount: 67, isActive: true, icon: '⚽' },
  { id: 'c7', name: 'Accessories', slug: 'accessories', description: 'Fashion Accessories', parentId: null, imageUrl: null, productCount: 123, isActive: true, icon: '👜' },
  { id: 'c8', name: 'Kids', slug: 'kids', description: 'Kids Fashion & Toys', parentId: null, imageUrl: null, productCount: 98, isActive: true, icon: '🧸' },
  // Subcategories
  { id: 'c1-1', name: 'T-Shirts', slug: 'men-tshirts', description: 'Men\'s T-Shirts', parentId: 'c1', imageUrl: null, productCount: 45, isActive: true, icon: '👕' },
  { id: 'c1-2', name: 'Jeans', slug: 'men-jeans', description: 'Men\'s Jeans', parentId: 'c1', imageUrl: null, productCount: 32, isActive: true, icon: '👖' },
  { id: 'c1-3', name: 'Shirts', slug: 'men-shirts', description: 'Men\'s Shirts', parentId: 'c1', imageUrl: null, productCount: 28, isActive: true, icon: '👔' },
  { id: 'c2-1', name: 'Dresses', slug: 'women-dresses', description: 'Women\'s Dresses', parentId: 'c2', imageUrl: null, productCount: 56, isActive: true, icon: '👗' },
  { id: 'c2-2', name: 'Tops', slug: 'women-tops', description: 'Women\'s Tops', parentId: 'c2', imageUrl: null, productCount: 67, isActive: true, icon: '👚' },
  { id: 'c3-1', name: 'Smartphones', slug: 'smartphones', description: 'Mobile Phones', parentId: 'c3', imageUrl: null, productCount: 24, isActive: true, icon: '📱' },
  { id: 'c3-2', name: 'Earbuds', slug: 'earbuds', description: 'Wireless Earbuds', parentId: 'c3', imageUrl: null, productCount: 18, isActive: true, icon: '🎧' },
  { id: 'c3-3', name: 'Smartwatches', slug: 'smartwatches', description: 'Smart Watches', parentId: 'c3', imageUrl: null, productCount: 15, isActive: true, icon: '⌚' },
];

export const mockProducts: MockProduct[] = [
  // Men's T-Shirts
  {
    id: 'p1',
    name: 'Premium Cotton T-Shirt',
    slug: 'premium-cotton-tshirt',
    sku: 'MTS-001',
    description: `<p>Experience ultimate comfort with our Premium Cotton T-Shirt. Made from 100% organic cotton, this t-shirt offers exceptional softness and breathability.</p>
    <ul>
      <li>100% Organic Cotton</li>
      <li>Pre-shrunk fabric</li>
      <li>Reinforced stitching</li>
      <li>Available in multiple colors</li>
    </ul>
    <p>Perfect for everyday wear, whether you're heading to work or enjoying a casual day out.</p>`,
    shortDescription: 'Comfortable 100% cotton t-shirt with premium quality fabric.',
    categoryId: 'c1-1',
    categoryName: 'T-Shirts',
    brandId: 'b6',
    brandName: 'H&M',
    costPrice: 450,
    sellingPrice: 799,
    compareAtPrice: 999,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: false,
    discount: 20,
    images: [
      { id: 'img1', url: '/images/products/tshirt-1.jpg', alt: 'Premium Cotton T-Shirt Front', position: 0 },
      { id: 'img2', url: '/images/products/tshirt-2.jpg', alt: 'Premium Cotton T-Shirt Back', position: 1 },
      { id: 'img3', url: '/images/products/tshirt-3.jpg', alt: 'Premium Cotton T-Shirt Detail', position: 2 },
    ],
    variants: [
      { id: 'v1-1', productId: 'p1', name: 'Black - S', sku: 'MTS-001-BLK-S', sellingPrice: 799, compareAtPrice: 999, stock: 25, isDefault: false, options: { color: 'Black', size: 'S' } },
      { id: 'v1-2', productId: 'p1', name: 'Black - M', sku: 'MTS-001-BLK-M', sellingPrice: 799, compareAtPrice: 999, stock: 42, isDefault: true, options: { color: 'Black', size: 'M' } },
      { id: 'v1-3', productId: 'p1', name: 'Black - L', sku: 'MTS-001-BLK-L', sellingPrice: 799, compareAtPrice: 999, stock: 38, isDefault: false, options: { color: 'Black', size: 'L' } },
      { id: 'v1-4', productId: 'p1', name: 'Black - XL', sku: 'MTS-001-BLK-XL', sellingPrice: 799, compareAtPrice: 999, stock: 15, isDefault: false, options: { color: 'Black', size: 'XL' } },
      { id: 'v1-5', productId: 'p1', name: 'White - S', sku: 'MTS-001-WHT-S', sellingPrice: 799, compareAtPrice: 999, stock: 30, isDefault: false, options: { color: 'White', size: 'S' } },
      { id: 'v1-6', productId: 'p1', name: 'White - M', sku: 'MTS-001-WHT-M', sellingPrice: 799, compareAtPrice: 999, stock: 45, isDefault: false, options: { color: 'White', size: 'M' } },
      { id: 'v1-7', productId: 'p1', name: 'White - L', sku: 'MTS-001-WHT-L', sellingPrice: 799, compareAtPrice: 999, stock: 22, isDefault: false, options: { color: 'White', size: 'L' } },
      { id: 'v1-8', productId: 'p1', name: 'Navy - M', sku: 'MTS-001-NVY-M', sellingPrice: 799, compareAtPrice: 999, stock: 0, isDefault: false, options: { color: 'Navy', size: 'M' } },
      { id: 'v1-9', productId: 'p1', name: 'Navy - L', sku: 'MTS-001-NVY-L', sellingPrice: 799, compareAtPrice: 999, stock: 18, isDefault: false, options: { color: 'Navy', size: 'L' } },
    ],
    attributes: [
      { id: 'a1', name: 'Material', value: '100% Organic Cotton' },
      { id: 'a2', name: 'Fit', value: 'Regular Fit' },
      { id: 'a3', name: 'Care', value: 'Machine wash cold' },
    ],
    stock: 235,
    rating: 4.5,
    reviewCount: 127,
    soldCount: 1234,
    deliveryEta: '2-3 days',
    tags: ['cotton', 'casual', 'summer'],
    createdAt: '2025-01-15T10:00:00Z',
    updatedAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'p2',
    name: 'Slim Fit Denim Jeans',
    slug: 'slim-fit-denim-jeans',
    sku: 'MJN-001',
    description: `<p>Classic slim-fit denim jeans crafted from premium stretch denim for all-day comfort.</p>
    <ul>
      <li>98% Cotton, 2% Elastane</li>
      <li>Slim fit design</li>
      <li>5-pocket styling</li>
      <li>Button fly closure</li>
    </ul>`,
    shortDescription: 'Classic slim-fit denim with stretch for comfort.',
    categoryId: 'c1-2',
    categoryName: 'Jeans',
    brandId: 'b7',
    brandName: 'Zara',
    costPrice: 900,
    sellingPrice: 1499,
    compareAtPrice: 1999,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: false,
    discount: 25,
    images: [
      { id: 'img4', url: '/images/products/jeans-1.jpg', alt: 'Slim Fit Denim Jeans', position: 0 },
    ],
    variants: [
      { id: 'v2-1', productId: 'p2', name: 'Blue - 28', sku: 'MJN-001-BLU-28', sellingPrice: 1499, compareAtPrice: 1999, stock: 15, isDefault: false, options: { color: 'Blue', size: '28' } },
      { id: 'v2-2', productId: 'p2', name: 'Blue - 30', sku: 'MJN-001-BLU-30', sellingPrice: 1499, compareAtPrice: 1999, stock: 28, isDefault: true, options: { color: 'Blue', size: '30' } },
      { id: 'v2-3', productId: 'p2', name: 'Blue - 32', sku: 'MJN-001-BLU-32', sellingPrice: 1499, compareAtPrice: 1999, stock: 35, isDefault: false, options: { color: 'Blue', size: '32' } },
      { id: 'v2-4', productId: 'p2', name: 'Blue - 34', sku: 'MJN-001-BLU-34', sellingPrice: 1499, compareAtPrice: 1999, stock: 20, isDefault: false, options: { color: 'Blue', size: '34' } },
      { id: 'v2-5', productId: 'p2', name: 'Black - 30', sku: 'MJN-001-BLK-30', sellingPrice: 1499, compareAtPrice: 1999, stock: 22, isDefault: false, options: { color: 'Black', size: '30' } },
      { id: 'v2-6', productId: 'p2', name: 'Black - 32', sku: 'MJN-001-BLK-32', sellingPrice: 1499, compareAtPrice: 1999, stock: 18, isDefault: false, options: { color: 'Black', size: '32' } },
    ],
    attributes: [
      { id: 'a4', name: 'Material', value: '98% Cotton, 2% Elastane' },
      { id: 'a5', name: 'Fit', value: 'Slim Fit' },
      { id: 'a6', name: 'Rise', value: 'Mid Rise' },
    ],
    stock: 138,
    rating: 4.3,
    reviewCount: 89,
    soldCount: 567,
    deliveryEta: '2-3 days',
    tags: ['denim', 'jeans', 'casual'],
    createdAt: '2025-02-10T10:00:00Z',
    updatedAt: '2026-02-18T10:00:00Z',
  },
  {
    id: 'p3',
    name: 'Wireless Earbuds Pro',
    slug: 'wireless-earbuds-pro',
    sku: 'ELC-001',
    description: `<p>Premium wireless earbuds with active noise cancellation and crystal-clear sound quality.</p>
    <ul>
      <li>Active Noise Cancellation</li>
      <li>30-hour battery life with case</li>
      <li>IPX5 water resistance</li>
      <li>Touch controls</li>
      <li>Wireless charging case</li>
    </ul>`,
    shortDescription: 'Premium ANC earbuds with 30-hour battery life.',
    categoryId: 'c3-2',
    categoryName: 'Earbuds',
    brandId: 'b5',
    brandName: 'Xiaomi',
    costPrice: 1500,
    sellingPrice: 2499,
    compareAtPrice: 3499,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: true,
    flashSaleEndTime: '2026-02-28T23:59:59Z',
    discount: 29,
    images: [
      { id: 'img5', url: '/images/products/earbuds-1.jpg', alt: 'Wireless Earbuds Pro', position: 0 },
    ],
    variants: [
      { id: 'v3-1', productId: 'p3', name: 'Black', sku: 'ELC-001-BLK', sellingPrice: 2499, compareAtPrice: 3499, stock: 56, isDefault: true, options: { color: 'Black' } },
      { id: 'v3-2', productId: 'p3', name: 'White', sku: 'ELC-001-WHT', sellingPrice: 2499, compareAtPrice: 3499, stock: 42, isDefault: false, options: { color: 'White' } },
    ],
    attributes: [
      { id: 'a7', name: 'Battery', value: '30 hours with case' },
      { id: 'a8', name: 'Driver Size', value: '11mm' },
      { id: 'a9', name: 'Connectivity', value: 'Bluetooth 5.2' },
    ],
    stock: 98,
    rating: 4.7,
    reviewCount: 234,
    soldCount: 1890,
    deliveryEta: '1-2 days',
    tags: ['earbuds', 'wireless', 'anc'],
    createdAt: '2025-03-05T10:00:00Z',
    updatedAt: '2026-02-22T10:00:00Z',
  },
  {
    id: 'p4',
    name: 'Smart Watch Series 5',
    slug: 'smart-watch-series-5',
    sku: 'ELC-002',
    description: `<p>Advanced smartwatch with health monitoring, GPS, and 7-day battery life.</p>
    <ul>
      <li>1.4" AMOLED display</li>
      <li>Heart rate & SpO2 monitoring</li>
      <li>Built-in GPS</li>
      <li>100+ sports modes</li>
      <li>5ATM water resistance</li>
    </ul>`,
    shortDescription: 'Feature-packed smartwatch with health tracking.',
    categoryId: 'c3-3',
    categoryName: 'Smartwatches',
    brandId: 'b5',
    brandName: 'Xiaomi',
    costPrice: 3500,
    sellingPrice: 5999,
    compareAtPrice: 7499,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: true,
    flashSaleEndTime: '2026-02-28T23:59:59Z',
    discount: 20,
    images: [
      { id: 'img6', url: '/images/products/smartwatch-1.jpg', alt: 'Smart Watch Series 5', position: 0 },
    ],
    variants: [
      { id: 'v4-1', productId: 'p4', name: 'Black', sku: 'ELC-002-BLK', sellingPrice: 5999, compareAtPrice: 7499, stock: 25, isDefault: true, options: { color: 'Black' } },
      { id: 'v4-2', productId: 'p4', name: 'Silver', sku: 'ELC-002-SLV', sellingPrice: 5999, compareAtPrice: 7499, stock: 18, isDefault: false, options: { color: 'Silver' } },
      { id: 'v4-3', productId: 'p4', name: 'Gold', sku: 'ELC-002-GLD', sellingPrice: 6499, compareAtPrice: 7999, stock: 12, isDefault: false, options: { color: 'Gold' } },
    ],
    attributes: [
      { id: 'a10', name: 'Display', value: '1.4" AMOLED' },
      { id: 'a11', name: 'Battery', value: '7 days typical use' },
      { id: 'a12', name: 'Water Resistance', value: '5ATM' },
    ],
    stock: 55,
    rating: 4.6,
    reviewCount: 178,
    soldCount: 892,
    deliveryEta: '1-2 days',
    tags: ['smartwatch', 'fitness', 'health'],
    createdAt: '2025-04-12T10:00:00Z',
    updatedAt: '2026-02-21T10:00:00Z',
  },
  {
    id: 'p5',
    name: 'Summer Floral Dress',
    slug: 'summer-floral-dress',
    sku: 'WDR-001',
    description: `<p>Beautiful floral print midi dress perfect for summer occasions.</p>
    <ul>
      <li>Lightweight polyester blend</li>
      <li>Adjustable waist tie</li>
      <li>V-neckline</li>
      <li>Midi length</li>
    </ul>`,
    shortDescription: 'Elegant floral midi dress for summer.',
    categoryId: 'c2-1',
    categoryName: 'Dresses',
    brandId: 'b7',
    brandName: 'Zara',
    costPrice: 800,
    sellingPrice: 1299,
    compareAtPrice: 1699,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: false,
    discount: 24,
    images: [
      { id: 'img7', url: '/images/products/dress-1.jpg', alt: 'Summer Floral Dress', position: 0 },
    ],
    variants: [
      { id: 'v5-1', productId: 'p5', name: 'Floral Pink - XS', sku: 'WDR-001-FPK-XS', sellingPrice: 1299, compareAtPrice: 1699, stock: 8, isDefault: false, options: { color: 'Floral Pink', size: 'XS' } },
      { id: 'v5-2', productId: 'p5', name: 'Floral Pink - S', sku: 'WDR-001-FPK-S', sellingPrice: 1299, compareAtPrice: 1699, stock: 15, isDefault: true, options: { color: 'Floral Pink', size: 'S' } },
      { id: 'v5-3', productId: 'p5', name: 'Floral Pink - M', sku: 'WDR-001-FPK-M', sellingPrice: 1299, compareAtPrice: 1699, stock: 20, isDefault: false, options: { color: 'Floral Pink', size: 'M' } },
      { id: 'v5-4', productId: 'p5', name: 'Floral Pink - L', sku: 'WDR-001-FPK-L', sellingPrice: 1299, compareAtPrice: 1699, stock: 12, isDefault: false, options: { color: 'Floral Pink', size: 'L' } },
      { id: 'v5-5', productId: 'p5', name: 'Floral Blue - S', sku: 'WDR-001-FBL-S', sellingPrice: 1299, compareAtPrice: 1699, stock: 10, isDefault: false, options: { color: 'Floral Blue', size: 'S' } },
      { id: 'v5-6', productId: 'p5', name: 'Floral Blue - M', sku: 'WDR-001-FBL-M', sellingPrice: 1299, compareAtPrice: 1699, stock: 14, isDefault: false, options: { color: 'Floral Blue', size: 'M' } },
    ],
    attributes: [
      { id: 'a13', name: 'Material', value: 'Polyester Blend' },
      { id: 'a14', name: 'Length', value: 'Midi' },
      { id: 'a15', name: 'Occasion', value: 'Casual, Party' },
    ],
    stock: 79,
    rating: 4.8,
    reviewCount: 156,
    soldCount: 723,
    deliveryEta: '2-3 days',
    tags: ['dress', 'summer', 'floral'],
    createdAt: '2025-05-20T10:00:00Z',
    updatedAt: '2026-02-19T10:00:00Z',
  },
  {
    id: 'p6',
    name: 'Sports Running Shoes',
    slug: 'sports-running-shoes',
    sku: 'SPT-001',
    description: `<p>High-performance running shoes with advanced cushioning technology.</p>
    <ul>
      <li>Breathable mesh upper</li>
      <li>EVA foam midsole</li>
      <li>Rubber outsole for grip</li>
      <li>Reflective details</li>
    </ul>`,
    shortDescription: 'Lightweight running shoes with superior cushioning.',
    categoryId: 'c6',
    categoryName: 'Sports',
    brandId: 'b1',
    brandName: 'Nike',
    costPrice: 2500,
    sellingPrice: 3999,
    compareAtPrice: 4999,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: true,
    flashSaleEndTime: '2026-02-28T23:59:59Z',
    discount: 20,
    images: [
      { id: 'img8', url: '/images/products/shoes-1.jpg', alt: 'Sports Running Shoes', position: 0 },
    ],
    variants: [
      { id: 'v6-1', productId: 'p6', name: 'Black/White - 40', sku: 'SPT-001-BW-40', sellingPrice: 3999, compareAtPrice: 4999, stock: 8, isDefault: false, options: { color: 'Black/White', size: '40' } },
      { id: 'v6-2', productId: 'p6', name: 'Black/White - 41', sku: 'SPT-001-BW-41', sellingPrice: 3999, compareAtPrice: 4999, stock: 12, isDefault: false, options: { color: 'Black/White', size: '41' } },
      { id: 'v6-3', productId: 'p6', name: 'Black/White - 42', sku: 'SPT-001-BW-42', sellingPrice: 3999, compareAtPrice: 4999, stock: 15, isDefault: true, options: { color: 'Black/White', size: '42' } },
      { id: 'v6-4', productId: 'p6', name: 'Black/White - 43', sku: 'SPT-001-BW-43', sellingPrice: 3999, compareAtPrice: 4999, stock: 10, isDefault: false, options: { color: 'Black/White', size: '43' } },
      { id: 'v6-5', productId: 'p6', name: 'Black/White - 44', sku: 'SPT-001-BW-44', sellingPrice: 3999, compareAtPrice: 4999, stock: 6, isDefault: false, options: { color: 'Black/White', size: '44' } },
      { id: 'v6-6', productId: 'p6', name: 'Red/Black - 42', sku: 'SPT-001-RB-42', sellingPrice: 3999, compareAtPrice: 4999, stock: 0, isDefault: false, options: { color: 'Red/Black', size: '42' } },
    ],
    attributes: [
      { id: 'a16', name: 'Upper', value: 'Breathable Mesh' },
      { id: 'a17', name: 'Sole', value: 'Rubber' },
      { id: 'a18', name: 'Type', value: 'Running' },
    ],
    stock: 51,
    rating: 4.5,
    reviewCount: 201,
    soldCount: 1456,
    deliveryEta: '2-3 days',
    tags: ['shoes', 'running', 'sports'],
    createdAt: '2025-06-15T10:00:00Z',
    updatedAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'p7',
    name: 'Leather Wallet Classic',
    slug: 'leather-wallet-classic',
    sku: 'ACC-001',
    description: `<p>Genuine leather bifold wallet with multiple card slots.</p>
    <ul>
      <li>100% genuine leather</li>
      <li>8 card slots</li>
      <li>2 bill compartments</li>
      <li>RFID blocking</li>
    </ul>`,
    shortDescription: 'Classic leather wallet with RFID protection.',
    categoryId: 'c7',
    categoryName: 'Accessories',
    brandId: 'b6',
    brandName: 'H&M',
    costPrice: 500,
    sellingPrice: 999,
    compareAtPrice: null,
    status: 'ACTIVE',
    isFeatured: false,
    isFlashSale: false,
    discount: 0,
    images: [
      { id: 'img9', url: '/images/products/wallet-1.jpg', alt: 'Leather Wallet Classic', position: 0 },
    ],
    variants: [
      { id: 'v7-1', productId: 'p7', name: 'Brown', sku: 'ACC-001-BRN', sellingPrice: 999, compareAtPrice: null, stock: 45, isDefault: true, options: { color: 'Brown' } },
      { id: 'v7-2', productId: 'p7', name: 'Black', sku: 'ACC-001-BLK', sellingPrice: 999, compareAtPrice: null, stock: 38, isDefault: false, options: { color: 'Black' } },
      { id: 'v7-3', productId: 'p7', name: 'Tan', sku: 'ACC-001-TAN', sellingPrice: 999, compareAtPrice: null, stock: 22, isDefault: false, options: { color: 'Tan' } },
    ],
    attributes: [
      { id: 'a19', name: 'Material', value: 'Genuine Leather' },
      { id: 'a20', name: 'Features', value: 'RFID Blocking' },
    ],
    stock: 105,
    rating: 4.4,
    reviewCount: 67,
    soldCount: 432,
    deliveryEta: '2-3 days',
    tags: ['wallet', 'leather', 'accessories'],
    createdAt: '2025-07-10T10:00:00Z',
    updatedAt: '2026-02-17T10:00:00Z',
  },
  {
    id: 'p8',
    name: 'Bluetooth Speaker Portable',
    slug: 'bluetooth-speaker-portable',
    sku: 'ELC-003',
    description: `<p>Powerful portable Bluetooth speaker with 360° sound.</p>
    <ul>
      <li>20W output power</li>
      <li>IPX7 waterproof</li>
      <li>12-hour battery</li>
      <li>TWS pairing</li>
    </ul>`,
    shortDescription: 'Waterproof portable speaker with 12-hour battery.',
    categoryId: 'c3',
    categoryName: 'Electronics',
    brandId: 'b5',
    brandName: 'Xiaomi',
    costPrice: 1200,
    sellingPrice: 1899,
    compareAtPrice: 2499,
    status: 'ACTIVE',
    isFeatured: false,
    isFlashSale: true,
    flashSaleEndTime: '2026-02-28T23:59:59Z',
    discount: 24,
    images: [
      { id: 'img10', url: '/images/products/speaker-1.jpg', alt: 'Bluetooth Speaker Portable', position: 0 },
    ],
    variants: [
      { id: 'v8-1', productId: 'p8', name: 'Black', sku: 'ELC-003-BLK', sellingPrice: 1899, compareAtPrice: 2499, stock: 35, isDefault: true, options: { color: 'Black' } },
      { id: 'v8-2', productId: 'p8', name: 'Blue', sku: 'ELC-003-BLU', sellingPrice: 1899, compareAtPrice: 2499, stock: 28, isDefault: false, options: { color: 'Blue' } },
      { id: 'v8-3', productId: 'p8', name: 'Red', sku: 'ELC-003-RED', sellingPrice: 1899, compareAtPrice: 2499, stock: 15, isDefault: false, options: { color: 'Red' } },
    ],
    attributes: [
      { id: 'a21', name: 'Output', value: '20W' },
      { id: 'a22', name: 'Waterproof', value: 'IPX7' },
      { id: 'a23', name: 'Battery', value: '12 hours' },
    ],
    stock: 78,
    rating: 4.3,
    reviewCount: 89,
    soldCount: 567,
    deliveryEta: '1-2 days',
    tags: ['speaker', 'bluetooth', 'portable'],
    createdAt: '2025-08-05T10:00:00Z',
    updatedAt: '2026-02-22T10:00:00Z',
  },
  {
    id: 'p9',
    name: 'Power Bank 20000mAh',
    slug: 'power-bank-20000mah',
    sku: 'ELC-004',
    description: `<p>High-capacity power bank with fast charging support.</p>
    <ul>
      <li>20000mAh capacity</li>
      <li>22.5W fast charging</li>
      <li>3 output ports</li>
      <li>LED display</li>
    </ul>`,
    shortDescription: '20000mAh power bank with 22.5W fast charging.',
    categoryId: 'c3',
    categoryName: 'Electronics',
    brandId: 'b5',
    brandName: 'Xiaomi',
    costPrice: 800,
    sellingPrice: 1299,
    compareAtPrice: 1699,
    status: 'ACTIVE',
    isFeatured: false,
    isFlashSale: true,
    flashSaleEndTime: '2026-02-28T23:59:59Z',
    discount: 24,
    images: [
      { id: 'img11', url: '/images/products/powerbank-1.jpg', alt: 'Power Bank 20000mAh', position: 0 },
    ],
    variants: [
      { id: 'v9-1', productId: 'p9', name: 'Black', sku: 'ELC-004-BLK', sellingPrice: 1299, compareAtPrice: 1699, stock: 120, isDefault: true, options: { color: 'Black' } },
      { id: 'v9-2', productId: 'p9', name: 'White', sku: 'ELC-004-WHT', sellingPrice: 1299, compareAtPrice: 1699, stock: 85, isDefault: false, options: { color: 'White' } },
    ],
    attributes: [
      { id: 'a24', name: 'Capacity', value: '20000mAh' },
      { id: 'a25', name: 'Fast Charging', value: '22.5W' },
      { id: 'a26', name: 'Ports', value: '3 Output, 2 Input' },
    ],
    stock: 205,
    rating: 4.5,
    reviewCount: 312,
    soldCount: 2345,
    deliveryEta: '1-2 days',
    tags: ['powerbank', 'charger', 'portable'],
    createdAt: '2025-09-12T10:00:00Z',
    updatedAt: '2026-02-21T10:00:00Z',
  },
  {
    id: 'p10',
    name: 'Casual Cotton Polo',
    slug: 'casual-cotton-polo',
    sku: 'MTS-002',
    description: `<p>Classic polo shirt perfect for smart casual occasions.</p>
    <ul>
      <li>100% cotton pique</li>
      <li>Regular fit</li>
      <li>Buttoned placket</li>
      <li>Ribbed collar and cuffs</li>
    </ul>`,
    shortDescription: 'Classic cotton polo for everyday wear.',
    categoryId: 'c1-1',
    categoryName: 'T-Shirts',
    brandId: 'b6',
    brandName: 'H&M',
    costPrice: 550,
    sellingPrice: 899,
    compareAtPrice: null,
    status: 'ACTIVE',
    isFeatured: false,
    isFlashSale: false,
    discount: 0,
    images: [
      { id: 'img12', url: '/images/products/polo-1.jpg', alt: 'Casual Cotton Polo', position: 0 },
    ],
    variants: [
      { id: 'v10-1', productId: 'p10', name: 'Navy - M', sku: 'MTS-002-NVY-M', sellingPrice: 899, compareAtPrice: null, stock: 30, isDefault: true, options: { color: 'Navy', size: 'M' } },
      { id: 'v10-2', productId: 'p10', name: 'Navy - L', sku: 'MTS-002-NVY-L', sellingPrice: 899, compareAtPrice: null, stock: 25, isDefault: false, options: { color: 'Navy', size: 'L' } },
      { id: 'v10-3', productId: 'p10', name: 'White - M', sku: 'MTS-002-WHT-M', sellingPrice: 899, compareAtPrice: null, stock: 28, isDefault: false, options: { color: 'White', size: 'M' } },
      { id: 'v10-4', productId: 'p10', name: 'White - L', sku: 'MTS-002-WHT-L', sellingPrice: 899, compareAtPrice: null, stock: 22, isDefault: false, options: { color: 'White', size: 'L' } },
      { id: 'v10-5', productId: 'p10', name: 'Black - M', sku: 'MTS-002-BLK-M', sellingPrice: 899, compareAtPrice: null, stock: 35, isDefault: false, options: { color: 'Black', size: 'M' } },
    ],
    attributes: [
      { id: 'a27', name: 'Material', value: '100% Cotton Pique' },
      { id: 'a28', name: 'Fit', value: 'Regular Fit' },
    ],
    stock: 140,
    rating: 4.2,
    reviewCount: 45,
    soldCount: 289,
    deliveryEta: '2-3 days',
    tags: ['polo', 'casual', 'cotton'],
    createdAt: '2025-10-01T10:00:00Z',
    updatedAt: '2026-02-18T10:00:00Z',
  },
  {
    id: 'p11',
    name: 'Backpack Travel Pro',
    slug: 'backpack-travel-pro',
    sku: 'ACC-002',
    description: `<p>Spacious travel backpack with laptop compartment and USB charging port.</p>
    <ul>
      <li>40L capacity</li>
      <li>15.6" laptop compartment</li>
      <li>USB charging port</li>
      <li>Water-resistant fabric</li>
      <li>Anti-theft pocket</li>
    </ul>`,
    shortDescription: 'Travel backpack with laptop compartment and USB port.',
    categoryId: 'c7',
    categoryName: 'Accessories',
    brandId: 'b6',
    brandName: 'H&M',
    costPrice: 1500,
    sellingPrice: 2499,
    compareAtPrice: 2999,
    status: 'ACTIVE',
    isFeatured: true,
    isFlashSale: false,
    discount: 17,
    images: [
      { id: 'img13', url: '/images/products/backpack-1.jpg', alt: 'Backpack Travel Pro', position: 0 },
    ],
    variants: [
      { id: 'v11-1', productId: 'p11', name: 'Black', sku: 'ACC-002-BLK', sellingPrice: 2499, compareAtPrice: 2999, stock: 42, isDefault: true, options: { color: 'Black' } },
      { id: 'v11-2', productId: 'p11', name: 'Gray', sku: 'ACC-002-GRY', sellingPrice: 2499, compareAtPrice: 2999, stock: 28, isDefault: false, options: { color: 'Gray' } },
      { id: 'v11-3', productId: 'p11', name: 'Navy', sku: 'ACC-002-NVY', sellingPrice: 2499, compareAtPrice: 2999, stock: 18, isDefault: false, options: { color: 'Navy' } },
    ],
    attributes: [
      { id: 'a29', name: 'Capacity', value: '40L' },
      { id: 'a30', name: 'Laptop Size', value: 'Up to 15.6"' },
      { id: 'a31', name: 'Material', value: 'Water-resistant Polyester' },
    ],
    stock: 88,
    rating: 4.6,
    reviewCount: 134,
    soldCount: 678,
    deliveryEta: '2-3 days',
    tags: ['backpack', 'travel', 'laptop'],
    createdAt: '2025-11-15T10:00:00Z',
    updatedAt: '2026-02-19T10:00:00Z',
  },
  {
    id: 'p12',
    name: 'Women\'s Casual Top',
    slug: 'womens-casual-top',
    sku: 'WTP-001',
    description: `<p>Comfortable and stylish casual top for everyday wear.</p>
    <ul>
      <li>Soft cotton blend</li>
      <li>Relaxed fit</li>
      <li>Round neckline</li>
      <li>Short sleeves</li>
    </ul>`,
    shortDescription: 'Comfortable casual top in soft cotton blend.',
    categoryId: 'c2-2',
    categoryName: 'Tops',
    brandId: 'b6',
    brandName: 'H&M',
    costPrice: 400,
    sellingPrice: 699,
    compareAtPrice: 899,
    status: 'ACTIVE',
    isFeatured: false,
    isFlashSale: false,
    discount: 22,
    images: [
      { id: 'img14', url: '/images/products/top-1.jpg', alt: 'Women\'s Casual Top', position: 0 },
    ],
    variants: [
      { id: 'v12-1', productId: 'p12', name: 'White - S', sku: 'WTP-001-WHT-S', sellingPrice: 699, compareAtPrice: 899, stock: 25, isDefault: false, options: { color: 'White', size: 'S' } },
      { id: 'v12-2', productId: 'p12', name: 'White - M', sku: 'WTP-001-WHT-M', sellingPrice: 699, compareAtPrice: 899, stock: 32, isDefault: true, options: { color: 'White', size: 'M' } },
      { id: 'v12-3', productId: 'p12', name: 'White - L', sku: 'WTP-001-WHT-L', sellingPrice: 699, compareAtPrice: 899, stock: 20, isDefault: false, options: { color: 'White', size: 'L' } },
      { id: 'v12-4', productId: 'p12', name: 'Blush - S', sku: 'WTP-001-BLS-S', sellingPrice: 699, compareAtPrice: 899, stock: 18, isDefault: false, options: { color: 'Blush', size: 'S' } },
      { id: 'v12-5', productId: 'p12', name: 'Blush - M', sku: 'WTP-001-BLS-M', sellingPrice: 699, compareAtPrice: 899, stock: 22, isDefault: false, options: { color: 'Blush', size: 'M' } },
    ],
    attributes: [
      { id: 'a32', name: 'Material', value: 'Cotton Blend' },
      { id: 'a33', name: 'Fit', value: 'Relaxed' },
    ],
    stock: 117,
    rating: 4.4,
    reviewCount: 78,
    soldCount: 456,
    deliveryEta: '2-3 days',
    tags: ['top', 'casual', 'women'],
    createdAt: '2025-12-01T10:00:00Z',
    updatedAt: '2026-02-20T10:00:00Z',
  },
];

// Helper functions
export function getProductBySlug(slug: string): MockProduct | undefined {
  return mockProducts.find(p => p.slug === slug);
}

export function getProductById(id: string): MockProduct | undefined {
  return mockProducts.find(p => p.id === id);
}

export function getProductsByCategory(categorySlug: string): MockProduct[] {
  const category = mockCategories.find(c => c.slug === categorySlug);
  if (!category) return [];
  return mockProducts.filter(p => 
    p.categoryId === category.id || 
    mockCategories.find(c => c.id === p.categoryId)?.parentId === category.id
  );
}

export function getFeaturedProducts(): MockProduct[] {
  return mockProducts.filter(p => p.isFeatured && p.status === 'ACTIVE');
}

export function getFlashSaleProducts(): MockProduct[] {
  return mockProducts.filter(p => p.isFlashSale && p.status === 'ACTIVE');
}

export function searchProducts(query: string): MockProduct[] {
  const lowerQuery = query.toLowerCase();
  return mockProducts.filter(p =>
    p.name.toLowerCase().includes(lowerQuery) ||
    p.shortDescription.toLowerCase().includes(lowerQuery) ||
    p.tags.some(tag => tag.toLowerCase().includes(lowerQuery)) ||
    p.categoryName.toLowerCase().includes(lowerQuery) ||
    p.brandName.toLowerCase().includes(lowerQuery)
  );
}

export function getRelatedProducts(productId: string, limit = 4): MockProduct[] {
  const product = getProductById(productId);
  if (!product) return [];
  
  return mockProducts
    .filter(p => p.id !== productId && (p.categoryId === product.categoryId || p.brandId === product.brandId))
    .slice(0, limit);
}

export function getCategoryBySlug(slug: string): MockCategory | undefined {
  return mockCategories.find(c => c.slug === slug);
}

export function getParentCategories(): MockCategory[] {
  return mockCategories.filter(c => c.parentId === null);
}

export function getSubcategories(parentId: string): MockCategory[] {
  return mockCategories.filter(c => c.parentId === parentId);
}

// Mock Collections
export const mockCollections: MockCollection[] = [
  {
    id: 'col1',
    name: 'Summer Essentials',
    slug: 'summer-essentials',
    description: 'Beat the heat with our handpicked summer collection. Lightweight, breathable, and stylish pieces perfect for the season.',
    imageUrl: null,
    bannerUrl: null,
    productIds: ['p1', 'p5', 'p12', 'p10'],
    isActive: true,
    isFeatured: true,
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'col2',
    name: 'Tech Deals',
    slug: 'tech-deals',
    description: 'Amazing discounts on the latest gadgets and electronics. Limited time offers!',
    imageUrl: null,
    bannerUrl: null,
    productIds: ['p3', 'p4', 'p6'],
    isActive: true,
    isFeatured: true,
    createdAt: '2026-01-20T10:00:00Z',
  },
  {
    id: 'col3',
    name: 'New Arrivals',
    slug: 'new-arrivals',
    description: 'Fresh styles just landed! Be the first to shop our newest additions.',
    imageUrl: null,
    bannerUrl: null,
    productIds: ['p7', 'p8', 'p9', 'p11', 'p12'],
    isActive: true,
    isFeatured: false,
    createdAt: '2026-02-01T10:00:00Z',
  },
  {
    id: 'col4',
    name: 'Best Sellers',
    slug: 'best-sellers',
    description: 'Our most popular products loved by thousands of customers.',
    imageUrl: null,
    bannerUrl: null,
    productIds: ['p1', 'p2', 'p3', 'p5'],
    isActive: true,
    isFeatured: true,
    createdAt: '2026-01-10T10:00:00Z',
  },
  {
    id: 'col5',
    name: 'Office Wear',
    slug: 'office-wear',
    description: 'Professional attire for your workplace. Smart, comfortable, and elegant.',
    imageUrl: null,
    bannerUrl: null,
    productIds: ['p2', 'p7', 'p11'],
    isActive: true,
    isFeatured: false,
    createdAt: '2026-01-25T10:00:00Z',
  },
];

export function getCollectionBySlug(slug: string): MockCollection | undefined {
  return mockCollections.find(c => c.slug === slug && c.isActive);
}

export function getCollectionProducts(collectionId: string): MockProduct[] {
  const collection = mockCollections.find(c => c.id === collectionId);
  if (!collection) return [];
  return mockProducts.filter(p => collection.productIds.includes(p.id) && p.status === 'ACTIVE');
}

export function getFeaturedCollections(): MockCollection[] {
  return mockCollections.filter(c => c.isFeatured && c.isActive);
}
