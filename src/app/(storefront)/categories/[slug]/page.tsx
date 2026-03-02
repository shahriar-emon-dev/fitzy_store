'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { 
  getCategoryBySlug, 
  getProductsByCategory, 
  getSubcategories,
  mockBrands 
} from '@/mocks/products';
import type { MockProduct, MockCategory } from '@/mocks/types';

type SortOption = 'newest' | 'price-low' | 'price-high' | 'best-selling' | 'rating';

interface FilterState {
  priceRange: [number, number];
  brands: string[];
  minRating: number;
  inStockOnly: boolean;
  discountOnly: boolean;
}

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotifications();
  
  const [category, setCategory] = useState<MockCategory | null>(null);
  const [products, setProducts] = useState<MockProduct[]>([]);
  const [subcategories, setSubcategories] = useState<MockCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, 50000],
    brands: [],
    minRating: 0,
    inStockOnly: false,
    discountOnly: false,
  });

  // Load category data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const cat = getCategoryBySlug(slug);
      if (!cat) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      
      setCategory(cat);
      setProducts(getProductsByCategory(slug));
      setSubcategories(getSubcategories(cat.id));
      setIsLoading(false);
    };
    
    loadData();
  }, [slug]);

  // Get unique brands from products
  const availableBrands = useMemo(() => {
    const brandIds = new Set(products.map(p => p.brandId));
    return mockBrands.filter(b => brandIds.has(b.id));
  }, [products]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products];
    
    // Apply filters
    result = result.filter(p => {
      if (p.sellingPrice < filters.priceRange[0] || p.sellingPrice > filters.priceRange[1]) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brandId)) return false;
      if (filters.minRating > 0 && p.rating < filters.minRating) return false;
      if (filters.inStockOnly && p.stock === 0) return false;
      if (filters.discountOnly && (!p.compareAtPrice || p.compareAtPrice <= p.sellingPrice)) return false;
      return true;
    });
    
    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price-high':
        result.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'best-selling':
        result.sort((a, b) => b.soldCount - a.soldCount);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
      default:
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    
    return result;
  }, [products, filters, sortBy]);

  const handleAddToCart = (product: MockProduct) => {
    const variant = product.variants.find(v => v.isDefault) || product.variants[0];
    if (!variant || variant.stock === 0) return;
    addToCart(product, variant, 1);
    showNotification(`${product.name} added to cart`, 'success');
  };

  const handleToggleWishlist = (product: MockProduct) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      showNotification(`${product.name} removed from wishlist`, 'info');
    } else {
      addToWishlist(product);
      showNotification(`${product.name} added to wishlist`, 'success');
    }
  };

  const clearFilters = () => {
    setFilters({
      priceRange: [0, 50000],
      brands: [],
      minRating: 0,
      inStockOnly: false,
      discountOnly: false,
    });
  };

  const activeFilterCount = 
    (filters.brands.length > 0 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0) +
    (filters.discountOnly ? 1 : 0);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-6">
            <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-72 bg-gray-100 rounded animate-pulse mt-2" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl aspect-3/4 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Not found state
  if (notFound || !category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Category Not Found</h1>
          <p className="text-gray-600 mb-6">The category you&apos;re looking for doesn&apos;t exist.</p>
          <Link href="/products" className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-full hover:bg-indigo-700">
            Browse All Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6 sm:py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-4 overflow-x-auto">
            <Link href="/" className="text-gray-500 hover:text-indigo-600 shrink-0">Home</Link>
            <span className="text-gray-300">/</span>
            <Link href="/products" className="text-gray-500 hover:text-indigo-600 shrink-0">Products</Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 truncate">{category.name}</span>
          </nav>
          
          <div className="flex items-center gap-4">
            <span className="text-4xl">{category.icon}</span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{category.name}</h1>
              <p className="text-gray-600 mt-1">{category.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {subcategories.map(sub => (
                <Link
                  key={sub.id}
                  href={`/categories/${sub.slug}`}
                  className="shrink-0 px-4 py-2 bg-gray-100 hover:bg-indigo-100 text-gray-700 hover:text-indigo-700 rounded-full text-sm font-medium transition-colors"
                >
                  {sub.icon} {sub.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <p className="text-gray-600">
            <span className="font-medium text-gray-900">{filteredProducts.length}</span> products
          </p>
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Mobile Filter Button */}
            <button
              onClick={() => setShowFilters(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border rounded-lg text-sm"
            >
              <span>🎛️</span>
              Filters
              {activeFilterCount > 0 && (
                <span className="bg-indigo-600 text-white text-xs px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
              )}
            </button>
            
            {/* Sort */}
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none px-4 py-2 bg-white border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="best-selling">Best Selling</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Desktop Filters */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-sm text-indigo-600 hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              {/* Brand Filter */}
              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium text-gray-900 mb-3">Brand</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {availableBrands.map(brand => (
                    <label key={brand.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.brands.includes(brand.id)}
                        onChange={e => {
                          setFilters(prev => ({
                            ...prev,
                            brands: e.target.checked
                              ? [...prev.brands, brand.id]
                              : prev.brands.filter(id => id !== brand.id)
                          }));
                        }}
                        className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                      />
                      <span className="text-sm text-gray-700">{brand.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rating Filter */}
              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium text-gray-900 mb-3">Minimum Rating</h4>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setFilters(prev => ({ ...prev, minRating: prev.minRating === rating ? 0 : rating }))}
                      className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-left text-sm transition-colors ${
                        filters.minRating === rating ? 'bg-indigo-100 text-indigo-700' : 'hover:bg-gray-100'
                      }`}
                    >
                      <span className="text-yellow-400">{'★'.repeat(rating)}{'☆'.repeat(5-rating)}</span>
                      <span>& up</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Other Filters */}
              <div className="border-t pt-4 mt-4 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStockOnly}
                    onChange={e => setFilters(prev => ({ ...prev, inStockOnly: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">In Stock Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.discountOnly}
                    onChange={e => setFilters(prev => ({ ...prev, discountOnly: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                  />
                  <span className="text-sm text-gray-700">On Sale</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-xl p-12 text-center">
                <div className="text-6xl mb-4">📭</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-6">Try adjusting your filters or browse other categories.</p>
                <button onClick={clearFilters} className="text-indigo-600 hover:underline">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                {filteredProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={() => handleAddToCart(product)}
                    onToggleWishlist={() => handleToggleWishlist(product)}
                    isInWishlist={isInWishlist(product.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {showFilters && (
        <>
          <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowFilters(false)} />
          <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white z-50 overflow-y-auto">
            <div className="p-4 border-b flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-semibold text-lg">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="p-2 hover:bg-gray-100 rounded-full">✕</button>
            </div>
            
            <div className="p-4 space-y-6">
              {/* Brand */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Brand</h4>
                <div className="space-y-2">
                  {availableBrands.map(brand => (
                    <label key={brand.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.brands.includes(brand.id)}
                        onChange={e => {
                          setFilters(prev => ({
                            ...prev,
                            brands: e.target.checked
                              ? [...prev.brands, brand.id]
                              : prev.brands.filter(id => id !== brand.id)
                          }));
                        }}
                        className="w-4 h-4 text-indigo-600 rounded"
                      />
                      <span className="text-sm">{brand.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Minimum Rating</h4>
                <div className="space-y-2">
                  {[4, 3, 2, 1].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setFilters(prev => ({ ...prev, minRating: prev.minRating === rating ? 0 : rating }))}
                      className={`flex items-center gap-2 w-full px-3 py-2 rounded-lg text-left text-sm ${
                        filters.minRating === rating ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100'
                      }`}
                    >
                      <span className="text-yellow-400">{'★'.repeat(rating)}{'☆'.repeat(5-rating)}</span>
                      & up
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.inStockOnly}
                    onChange={e => setFilters(prev => ({ ...prev, inStockOnly: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm">In Stock Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.discountOnly}
                    onChange={e => setFilters(prev => ({ ...prev, discountOnly: e.target.checked }))}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <span className="text-sm">On Sale</span>
                </label>
              </div>
            </div>

            <div className="p-4 border-t sticky bottom-0 bg-white flex gap-3">
              <button
                onClick={clearFilters}
                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-medium"
              >
                Show Results
              </button>
            </div>
          </div>
        </>
      )}
    </div>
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
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.sellingPrice;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.sellingPrice / product.compareAtPrice!) * 100) 
    : 0;

  return (
    <div className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square bg-gray-100">
          {product.images[0]?.url ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-5xl text-gray-300">🛍️</div>
          )}
          {discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </div>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="bg-white px-3 py-1 rounded-full text-sm font-medium">Out of Stock</span>
            </div>
          )}
        </div>
      </Link>

      {/* Wishlist Button */}
      <button
        onClick={onToggleWishlist}
        className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors opacity-0 group-hover:opacity-100 ${
          isInWishlist ? 'bg-red-500 text-white' : 'bg-white text-gray-600 hover:bg-red-50'
        }`}
      >
        {isInWishlist ? '❤️' : '🤍'}
      </button>

      <div className="p-3 sm:p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-medium text-sm sm:text-base text-gray-900 line-clamp-2 group-hover:text-indigo-600 transition-colors min-h-10 sm:min-h-12">
            {product.name}
          </h3>
        </Link>
        
        {product.rating > 0 && (
          <div className="flex items-center gap-1 text-xs sm:text-sm mt-1">
            <span className="text-yellow-400">★</span>
            <span className="text-gray-600">{product.rating}</span>
            <span className="text-gray-400">({product.reviewCount})</span>
          </div>
        )}

        <div className="mt-2 flex items-center gap-2">
          <span className="font-bold text-gray-900">{formatCurrency(product.sellingPrice)}</span>
          {hasDiscount && (
            <span className="text-sm text-gray-400 line-through">{formatCurrency(product.compareAtPrice!)}</span>
          )}
        </div>

        <button
          onClick={onAddToCart}
          disabled={product.stock === 0}
          className="mt-3 w-full py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
