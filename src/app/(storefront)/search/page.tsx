'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { searchProducts, mockCategories } from '@/mocks/products';
import type { MockProduct } from '@/mocks/types';

function SearchContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotifications();

  const [products, setProducts] = useState<MockProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const results = await searchProducts(query);
      setProducts(results);
      setLoading(false);
    };
    load();
  }, [query]);

  // Sort products
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return a.sellingPrice - b.sellingPrice;
      case 'price-high': return b.sellingPrice - a.sellingPrice;
      case 'popular': return b.soldCount - a.soldCount;
      default: return 0;
    }
  });

  const handleAddToCart = (product: MockProduct) => {
    const variant = product.variants[0];
    if (!variant || variant.stock === 0) {
      showNotification('Out of stock', 'error');
      return;
    }
    addToCart(product, variant, 1);
    showNotification('Added to cart', 'success');
  };

  const handleWishlistToggle = (product: MockProduct) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      showNotification('Removed from wishlist', 'info');
    } else {
      addToWishlist(product);
      showNotification('Added to wishlist', 'success');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            {query ? `Search results for "${query}"` : 'Search Products'}
          </h1>
          {!loading && (
            <p className="text-sm text-gray-500 mt-1">
              {products.length} {products.length === 1 ? 'result' : 'results'} found
            </p>
          )}
        </div>

        {/* Sort Options */}
        <div className="flex items-center justify-between mb-4 bg-white rounded-lg p-3 shadow-sm">
          <span className="text-sm text-gray-600 hidden sm:block">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="popular">Most Popular</option>
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm">
            <span className="text-5xl block mb-4">🔍</span>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">No products found</h2>
            <p className="text-gray-500 mb-6">
              {query 
                ? `We couldn't find anything for "${query}". Try different keywords.`
                : 'Enter a search term to find products.'}
            </p>
            <Link href="/products" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700">
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {sortedProducts.map((product) => {
              const inWishlist = isInWishlist(product.id);
              const isOutOfStock = !product.variants.some(v => v.stock > 0);
              
              return (
                <div 
                  key={product.id}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  {/* Image */}
                  <Link href={`/products/${product.slug}`}>
                    <div className="relative aspect-square bg-gray-100">
                      {product.images[0]?.url ? (
                        <Image
                          src={product.images[0].url}
                          alt={product.images[0].alt || product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">
                          🛍️
                        </div>
                      )}
                      
                      {/* Badges */}
                      <div className="absolute top-2 left-2 flex flex-col gap-1">
                        {product.compareAtPrice && product.compareAtPrice > product.sellingPrice && (
                          <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                            -{Math.round((1 - product.sellingPrice / product.compareAtPrice) * 100)}%
                          </span>
                        )}
                        {isOutOfStock && (
                          <span className="bg-gray-800 text-white text-xs px-2 py-0.5 rounded-full">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleWishlistToggle(product);
                        }}
                        className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-white rounded-full shadow-md hover:scale-110 transition-transform"
                      >
                        <span className={inWishlist ? 'text-red-500' : 'text-gray-400'}>
                          {inWishlist ? '❤️' : '🤍'}
                        </span>
                      </button>
                    </div>
                  </Link>

                  {/* Details */}
                  <div className="p-3">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-yellow-400 text-sm">★</span>
                      <span className="text-xs text-gray-500">{product.rating.toFixed(1)}</span>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      {product.compareAtPrice && product.compareAtPrice > product.sellingPrice ? (
                        <>
                          <span className="font-bold text-indigo-600">{formatCurrency(product.sellingPrice)}</span>
                          <span className="text-xs text-gray-400 line-through">{formatCurrency(product.compareAtPrice)}</span>
                        </>
                      ) : (
                        <span className="font-bold text-gray-900">{formatCurrency(product.sellingPrice)}</span>
                      )}
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={isOutOfStock}
                      className="w-full mt-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800"
                    >
                      {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Suggestions when no query */}
        {!query && !loading && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Categories</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {mockCategories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="bg-white rounded-xl p-4 text-center hover:shadow-md transition-shadow"
                >
                  <span className="text-3xl block mb-2">🏷️</span>
                  <p className="text-sm font-medium text-gray-900">{cat.name}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-64" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
