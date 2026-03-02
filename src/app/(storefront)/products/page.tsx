'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { 
  searchProducts, 
  mockCategories, 
  mockBrands,
} from '@/mocks/products';
import { getAverageRating } from '@/mocks/reviews';
import type { MockProduct } from '@/mocks/types';

interface ProductFilters {
  categoryId?: string;
  brandId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  query?: string;
  minRating?: number;
  hasDiscount?: boolean;
  search?: string;
}

const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
];

const priceRanges = [
  { label: 'Under ৳500', min: 0, max: 500 },
  { label: '৳500 - ৳1,000', min: 500, max: 1000 },
  { label: '৳1,000 - ৳2,500', min: 1000, max: 2500 },
  { label: '৳2,500 - ৳5,000', min: 2500, max: 5000 },
  { label: 'Over ৳5,000', min: 5000, max: 100000 },
];

const ratingOptions = [4, 3, 2, 1];

function FilterDrawer({
  isOpen,
  onClose,
  filters,
  setFilters,
  onApply,
  onClear,
}: {
  isOpen: boolean;
  onClose: () => void;
  filters: ProductFilters;
  setFilters: React.Dispatch<React.SetStateAction<ProductFilters>>;
  onApply: () => void;
  onClear: () => void;
}) {
  const topCategories = mockCategories.filter(c => !c.parentId);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        onClick={onClose}
      />
      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-80 max-w-full bg-white z-50 lg:hidden shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Filters</h2>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="p-4 space-y-6">
          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Category</h3>
            <div className="space-y-2">
              <button
                onClick={() => setFilters(f => ({ ...f, categoryId: undefined }))}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  !filters.categoryId
                    ? 'bg-indigo-100 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                All Categories
              </button>
              {topCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setFilters(f => ({ ...f, categoryId: cat.id }))}
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    filters.categoryId === cat.id
                      ? 'bg-indigo-100 text-indigo-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Price Range</h3>
            <div className="space-y-2">
              {priceRanges.map((range, i) => (
                <label key={i} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="price"
                    checked={filters.minPrice === range.min && filters.maxPrice === range.max}
                    onChange={() => setFilters(f => ({ ...f, minPrice: range.min, maxPrice: range.max }))}
                    className="text-indigo-600"
                  />
                  <span className="text-sm text-gray-600">{range.label}</span>
                </label>
              ))}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="price"
                  checked={filters.minPrice === undefined && filters.maxPrice === undefined}
                  onChange={() => setFilters(f => ({ ...f, minPrice: undefined, maxPrice: undefined }))}
                  className="text-indigo-600"
                />
                <span className="text-sm text-gray-600">Any Price</span>
              </label>
            </div>
          </div>

          {/* Brand */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Brand</h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {mockBrands.map((brand) => (
                <label key={brand.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.brandId === brand.id}
                    onChange={(e) => setFilters(f => ({ ...f, brandId: e.target.checked ? brand.id : undefined }))}
                    className="text-indigo-600 rounded"
                  />
                  <span className="text-sm text-gray-600">{brand.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Rating</h3>
            <div className="space-y-2">
              {ratingOptions.map((rating) => (
                <label key={rating} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="rating"
                    checked={filters.minRating === rating}
                    onChange={() => setFilters(f => ({ ...f, minRating: rating }))}
                    className="text-indigo-600"
                  />
                  <span className="text-sm text-gray-600 flex items-center">
                    {'★'.repeat(rating)}{'☆'.repeat(5-rating)} & up
                  </span>
                </label>
              ))}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="rating"
                  checked={!filters.minRating}
                  onChange={() => setFilters(f => ({ ...f, minRating: undefined }))}
                  className="text-indigo-600"
                />
                <span className="text-sm text-gray-600">Any Rating</span>
              </label>
            </div>
          </div>

          {/* Other filters */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Other</h3>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!filters.inStock}
                  onChange={(e) => setFilters(f => ({ ...f, inStock: e.target.checked || undefined }))}
                  className="text-indigo-600 rounded"
                />
                <span className="text-sm text-gray-600">In Stock Only</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!filters.hasDiscount}
                  onChange={(e) => setFilters(f => ({ ...f, hasDiscount: e.target.checked || undefined }))}
                  className="text-indigo-600 rounded"
                />
                <span className="text-sm text-gray-600">On Sale</span>
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t p-4 flex gap-3">
          <button
            onClick={onClear}
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Clear All
          </button>
          <button
            onClick={() => { onApply(); onClose(); }}
            className="flex-1 px-4 py-2.5 bg-indigo-600 rounded-lg text-sm font-medium text-white hover:bg-indigo-700"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </>
  );
}

function ProductCard({ 
  product, 
  onAddToCart, 
  onToggleWishlist, 
  isInWishlist 
}: { 
  product: MockProduct; 
  onAddToCart: () => void;
  onToggleWishlist: () => void;
  isInWishlist: boolean;
}) {
  const ratingData = getAverageRating(product.id);
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.sellingPrice;
  const discountPercent = hasDiscount
    ? Math.round((1 - product.sellingPrice / product.compareAtPrice!) * 100)
    : 0;
  const defaultVariant = product.variants[0];
  const inStock = defaultVariant?.stock > 0;

  const renderStars = (r: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} className={i <= r ? 'text-yellow-400' : 'text-gray-300'}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all duration-300">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="aspect-square bg-linear-to-br from-gray-100 to-gray-200 relative overflow-hidden">
          {product.images[0]?.url ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-5xl sm:text-6xl text-gray-300 group-hover:scale-110 transition-transform duration-300">
              🛍️
            </div>
          )}
          {hasDiscount && discountPercent > 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
              -{discountPercent}%
            </span>
          )}
          {!inStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white text-gray-900 px-2 sm:px-3 py-1 rounded-lg font-medium text-xs sm:text-sm">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Wishlist button */}
      <button 
        onClick={onToggleWishlist}
        className={`absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full shadow-md flex items-center justify-center transition-all duration-200 ${
          isInWishlist 
            ? 'bg-red-500 text-white' 
            : 'bg-white text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100'
        }`}
        aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        {isInWishlist ? '❤️' : '🤍'}
      </button>

      {/* Info */}
      <div className="p-3 sm:p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-medium text-sm sm:text-base text-gray-900 line-clamp-2 mb-1.5 sm:mb-2 group-hover:text-indigo-600 transition-colors min-h-10 sm:min-h-12">
            {product.name}
          </h3>
        </Link>
        {ratingData.rating > 0 && (
          <div className="flex items-center gap-1 mb-1.5 sm:mb-2 text-xs sm:text-sm">
            {renderStars(Math.round(ratingData.rating))}
            <span className="text-gray-500">({ratingData.rating.toFixed(1)})</span>
          </div>
        )}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className="font-bold text-sm sm:text-base text-gray-900">{formatCurrency(product.sellingPrice)}</span>
          {hasDiscount && (
            <span className="text-xs sm:text-sm text-gray-400 line-through">{formatCurrency(product.compareAtPrice!)}</span>
          )}
        </div>
        <button
          onClick={onAddToCart}
          disabled={!inStock}
          className="w-full py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800"
        >
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const { addToCart } = useCart();
  const { wishlist: wishlistItems, addToWishlist, removeFromWishlist } = useWishlist();
  const { showNotification } = useNotifications();

  const [products, setProducts] = useState<MockProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [filters, setFilters] = useState<ProductFilters>({});

  const topCategories = mockCategories.filter(c => !c.parentId);

  // Initialize filters from URL params
  useEffect(() => {
    const category = searchParams.get('category');
    const flashSale = searchParams.get('flashSale');
    const featured = searchParams.get('featured');
    const search = searchParams.get('q');

    const initialFilters: ProductFilters = {};
    if (category) {
      const cat = mockCategories.find(c => c.slug === category);
      if (cat) initialFilters.categoryId = cat.id;
    }
    if (flashSale === 'true') initialFilters.hasDiscount = true;
    if (search) initialFilters.search = search;
    
    setFilters(initialFilters);
  }, [searchParams]);

  // Load products when filters or sort changes
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      try {
        // Search or get all products
        let results = filters.search 
          ? searchProducts(filters.search) 
          : searchProducts('');
        
        // Apply filters
        if (filters.categoryId) {
          results = results.filter(p => p.categoryId === filters.categoryId);
        }
        if (filters.brandId) {
          results = results.filter(p => p.brandId === filters.brandId);
        }
        if (filters.minPrice !== undefined) {
          results = results.filter(p => p.sellingPrice >= filters.minPrice!);
        }
        if (filters.maxPrice !== undefined) {
          results = results.filter(p => p.sellingPrice <= filters.maxPrice!);
        }
        if (filters.inStock) {
          results = results.filter(p => p.stock > 0);
        }
        if (filters.minRating) {
          results = results.filter(p => {
            const rating = getAverageRating(p.id);
            return rating.rating >= (filters.minRating || 0);
          });
        }
        if (filters.hasDiscount) {
          results = results.filter(p => p.compareAtPrice && p.compareAtPrice > p.sellingPrice);
        }
        
        // Apply sorting
        let sorted = [...results];
        switch (sortBy) {
          case 'price-low':
            sorted.sort((a, b) => a.sellingPrice - b.sellingPrice);
            break;
          case 'price-high':
            sorted.sort((a, b) => b.sellingPrice - a.sellingPrice);
            break;
          case 'rating':
            sorted.sort((a, b) => getAverageRating(b.id).rating - getAverageRating(a.id).rating);
            break;
          case 'popular':
            // Sort by featured status for now
            sorted.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
            break;
          case 'newest':
          default:
            sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
        setProducts(sorted);
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProducts();
  }, [filters, sortBy]);

  const handleAddToCart = (product: MockProduct) => {
    const variant = product.variants[0];
    if (!variant || variant.stock === 0) return;
    
    addToCart(product, variant, 1);
    showNotification(`${product.name} added to cart`, 'success');
  };

  const handleToggleWishlist = (product: MockProduct) => {
    const isInWishlist = wishlistItems.some(item => item.productId === product.id);
    if (isInWishlist) {
      removeFromWishlist(product.id);
      showNotification(`${product.name} removed from wishlist`, 'info');
    } else {
      addToWishlist(product);
      showNotification(`${product.name} added to wishlist`, 'success');
    }
  };

  const clearFilters = () => {
    setFilters({});
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Filter Drawer (Mobile) */}
      <FilterDrawer
        isOpen={showFilterDrawer}
        onClose={() => setShowFilterDrawer(false)}
        filters={filters}
        setFilters={setFilters}
        onApply={() => {}}
        onClear={clearFilters}
      />

      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="text-xs sm:text-sm">
            <Link href="/" className="text-gray-500 hover:text-indigo-600">Home</Link>
            <span className="mx-2 text-gray-300">/</span>
            <span className="text-gray-900">Products</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Sidebar Filters (Desktop) */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-xs text-indigo-600 hover:underline">
                    Clear all
                  </button>
                )}
              </div>
              
              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <input
                  type="text"
                  value={filters.search || ''}
                  onChange={(e) => setFilters(f => ({ ...f, search: e.target.value || undefined }))}
                  placeholder="Search products..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Categories */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <div className="space-y-1">
                  <button
                    onClick={() => setFilters(f => ({ ...f, categoryId: undefined }))}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      !filters.categoryId
                        ? 'bg-indigo-100 text-indigo-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    All Categories
                  </button>
                  {topCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setFilters(f => ({ ...f, categoryId: cat.id }))}
                      className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.categoryId === cat.id
                          ? 'bg-indigo-100 text-indigo-700 font-medium'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                <div className="space-y-1.5">
                  {priceRanges.map((range, i) => (
                    <label key={i} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input
                        type="radio"
                        name="price-desktop"
                        checked={filters.minPrice === range.min && filters.maxPrice === range.max}
                        onChange={() => setFilters(f => ({ ...f, minPrice: range.min, maxPrice: range.max }))}
                        className="text-indigo-600"
                      />
                      <span className="text-gray-600">{range.label}</span>
                    </label>
                  ))}
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="radio"
                      name="price-desktop"
                      checked={filters.minPrice === undefined && filters.maxPrice === undefined}
                      onChange={() => setFilters(f => ({ ...f, minPrice: undefined, maxPrice: undefined }))}
                      className="text-indigo-600"
                    />
                    <span className="text-gray-600">Any Price</span>
                  </label>
                </div>
              </div>

              {/* Other filters */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Other</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={!!filters.inStock}
                      onChange={(e) => setFilters(f => ({ ...f, inStock: e.target.checked || undefined }))}
                      className="text-indigo-600 rounded"
                    />
                    <span className="text-gray-600">In Stock Only</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={!!filters.hasDiscount}
                      onChange={(e) => setFilters(f => ({ ...f, hasDiscount: e.target.checked || undefined }))}
                      className="text-indigo-600 rounded"
                    />
                    <span className="text-gray-600">On Sale</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <main className="flex-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">All Products</h1>
                <p className="text-sm text-gray-500">{products.length} products found</p>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto">
                <button
                  onClick={() => setShowFilterDrawer(true)}
                  className="lg:hidden flex items-center gap-2 rounded-lg border border-gray-300 px-3 sm:px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="bg-indigo-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="flex-1 sm:flex-initial rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filters (mobile) */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-4 lg:hidden">
                {filters.categoryId && (
                  <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs">
                    {mockCategories.find(c => c.id === filters.categoryId)?.name}
                    <button onClick={() => setFilters(f => ({ ...f, categoryId: undefined }))} className="hover:text-indigo-900">✕</button>
                  </span>
                )}
                {filters.hasDiscount && (
                  <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs">
                    On Sale
                    <button onClick={() => setFilters(f => ({ ...f, hasDiscount: undefined }))} className="hover:text-indigo-900">✕</button>
                  </span>
                )}
                {filters.inStock && (
                  <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full text-xs">
                    In Stock
                    <button onClick={() => setFilters(f => ({ ...f, inStock: undefined }))} className="hover:text-indigo-900">✕</button>
                  </span>
                )}
              </div>
            )}

            {/* Grid */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl aspect-3/4 animate-pulse" />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {products.map((product) => (
                  <ProductCard 
                    key={product.id}
                    product={product}
                    onAddToCart={() => handleAddToCart(product)}
                    onToggleWishlist={() => handleToggleWishlist(product)}
                    isInWishlist={wishlistItems.some(item => item.productId === product.id)}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-12 sm:py-16">
                <div className="text-5xl sm:text-6xl mb-4">😔</div>
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-sm text-gray-500 mb-4">Try adjusting your filters or search query</p>
                <button
                  onClick={clearFilters}
                  className="rounded-lg bg-indigo-600 px-6 py-2 text-white font-medium hover:bg-indigo-700 text-sm"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
