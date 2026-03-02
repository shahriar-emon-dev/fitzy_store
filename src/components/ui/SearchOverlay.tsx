'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore } from '@/hooks/useStore';
import { searchProducts, mockProducts } from '@/mocks/products';
import { formatCurrency, cn } from '@/lib/utils';
import type { MockProduct } from '@/mocks/types';

const popularSearches = ['T-Shirt', 'Earbuds', 'Watch', 'Jeans', 'Dress', 'Shoes'];

export function SearchOverlay() {
  const { state, toggleSearch } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MockProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (state.isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state.isSearchOpen]);

  // Prevent body scroll when open
  useEffect(() => {
    if (state.isSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [state.isSearchOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleSearch(false);
        setQuery('');
        setResults([]);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [toggleSearch]);

  // Search with debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    const timer = setTimeout(() => {
      const searchResults = searchProducts(query);
      setResults(searchResults);
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleClose = useCallback(() => {
    toggleSearch(false);
    setQuery('');
    setResults([]);
  }, [toggleSearch]);

  const highlightMatch = (text: string, searchTerm: string) => {
    if (!searchTerm.trim()) return text;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <span key={i} className="bg-yellow-200 text-yellow-900">
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  if (!state.isSearchOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-60 transition-opacity"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Search Panel */}
      <div className="fixed inset-x-0 top-0 z-70 bg-white shadow-2xl max-h-[90vh] overflow-hidden animate-in slide-in-from-top duration-300">
        {/* Search Input */}
        <div className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="relative flex items-center gap-4">
              <div className="flex-1 relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-gray-400">
                  🔍
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for products..."
                  className="w-full rounded-full border border-gray-300 bg-gray-50 pl-12 pr-12 py-3 text-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl"
                  >
                    ×
                  </button>
                )}
              </div>
              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 font-medium px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>

        {/* Results / Suggestions */}
        <div className="container mx-auto px-4 py-6 max-h-[calc(90vh-80px)] overflow-y-auto">
          {!query.trim() ? (
            /* Popular Searches */
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                Popular Searches
              </h3>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Trending Products */}
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 mt-8">
                Trending Products
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {mockProducts.slice(0, 6).map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={handleClose}
                    className="group"
                  >
                    <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center text-4xl mb-2 group-hover:bg-indigo-50 transition-colors">
                      🛍️
                    </div>
                    <p className="text-sm text-gray-900 line-clamp-2 group-hover:text-indigo-600">
                      {product.name}
                    </p>
                    <p className="text-sm font-semibold text-gray-900">
                      {formatCurrency(product.sellingPrice)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          ) : isLoading ? (
            /* Loading State */
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
            </div>
          ) : results.length === 0 ? (
            /* No Results */
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🔍</span>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No results found for "{query}"
              </h3>
              <p className="text-gray-500 mb-4">
                Try different keywords or check the spelling
              </p>
              <Link
                href="/products"
                onClick={handleClose}
                className="inline-block rounded-full bg-indigo-600 px-6 py-2 text-white font-medium hover:bg-indigo-700"
              >
                Browse All Products
              </Link>
            </div>
          ) : (
            /* Search Results */
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  {results.length} Results for "{query}"
                </h3>
                <Link
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={handleClose}
                  className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                >
                  View All →
                </Link>
              </div>
              <div className="space-y-3">
                {results.slice(0, 8).map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    onClick={handleClose}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl shrink-0">
                      {product.images[0]?.url ? (
                        <Image
                          src={product.images[0].url}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="object-cover rounded-lg"
                        />
                      ) : (
                        '🛍️'
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 line-clamp-1">
                        {highlightMatch(product.name, query)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {product.categoryName} • {product.brandName}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(product.sellingPrice)}
                        </span>
                        {product.compareAtPrice && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatCurrency(product.compareAtPrice)}
                          </span>
                        )}
                        {product.discount > 0 && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">
                            -{product.discount}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-gray-400">→</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
