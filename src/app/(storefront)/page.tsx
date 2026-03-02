'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { 
  mockCategories, 
  getFeaturedProducts, 
  getFlashSaleProducts 
} from '@/mocks/products';
import { mockBanners } from '@/mocks/content';
import { getAverageRating } from '@/mocks/reviews';
import type { MockProduct } from '@/mocks/types';

// Category icons mapping
const categoryIcons: Record<string, string> = {
  'men': '👔',
  'women': '👗',
  'electronics': '📱',
  'home-living': '🏠',
  'beauty': '💄',
  'sports': '⚽',
  'kids': '🧸',
  'accessories': '👜',
};

function ProductCard({ 
  product, 
  isFlashSale = false,
  onAddToCart,
  onAddToWishlist,
  isInWishlist,
}: { 
  product: MockProduct; 
  isFlashSale?: boolean;
  onAddToCart: () => void;
  onAddToWishlist: () => void;
  isInWishlist: boolean;
}) {
  const defaultVariant = product.variants[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.sellingPrice;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.sellingPrice / product.compareAtPrice!) * 100) 
    : 0;
  const ratingData = getAverageRating(product.id);

  return (
    <div className="group rounded-xl bg-white border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Image */}
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          {product.images[0]?.url ? (
            <Image
              src={product.images[0].url}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-6xl text-gray-300">
              🛍️
            </div>
          )}
          {(isFlashSale || hasDiscount) && discountPercent > 0 && (
            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
              -{discountPercent}%
            </div>
          )}
          {product.isFeatured && (
            <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
              HOT
            </div>
          )}
        </div>
      </Link>

      {/* Quick actions (mobile-friendly) */}
      <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.preventDefault(); onAddToWishlist(); }}
          className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${
            isInWishlist 
              ? 'bg-red-500 text-white' 
              : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
          }`}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isInWishlist ? '❤️' : '🤍'}
        </button>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-medium text-sm sm:text-base text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        
        {isFlashSale && hasDiscount ? (
          <>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-red-600">
                {formatCurrency(product.sellingPrice)}
              </span>
              <span className="text-xs sm:text-sm text-gray-400 line-through">
                {formatCurrency(product.compareAtPrice!)}
              </span>
            </div>
            {/* Progress bar */}
            <div className="mt-2">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-linear-to-r from-orange-500 to-red-500"
                  style={{ width: `${Math.min(80, Math.random() * 60 + 20)}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Limited stock
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-gray-900">
                {formatCurrency(product.sellingPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs sm:text-sm text-gray-400 line-through">
                  {formatCurrency(product.compareAtPrice!)}
                </span>
              )}
            </div>
            {ratingData.rating > 0 && (
              <div className="mt-1 flex items-center gap-1">
                <span className="text-yellow-400 text-sm">★</span>
                <span className="text-xs sm:text-sm text-gray-600">{ratingData.rating.toFixed(1)}</span>
              </div>
            )}
          </>
        )}

        {/* Quick add to cart */}
        <button
          onClick={onAddToCart}
          disabled={defaultVariant.stock === 0}
          className="mt-3 w-full py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800"
        >
          {defaultVariant.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 23, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) {
          seconds = 59;
          minutes--;
        }
        if (minutes < 0) {
          minutes = 59;
          hours--;
        }
        if (hours < 0) {
          hours = 23;
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      <div className="bg-gray-900 text-white rounded px-1.5 sm:px-2 py-1 text-sm sm:text-lg font-bold">
        {pad(timeLeft.hours)}
      </div>
      <span className="text-white text-sm sm:text-base">:</span>
      <div className="bg-gray-900 text-white rounded px-1.5 sm:px-2 py-1 text-sm sm:text-lg font-bold">
        {pad(timeLeft.minutes)}
      </div>
      <span className="text-white text-sm sm:text-base">:</span>
      <div className="bg-gray-900 text-white rounded px-1.5 sm:px-2 py-1 text-sm sm:text-lg font-bold">
        {pad(timeLeft.seconds)}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { showNotification } = useNotifications();
  const [featuredProducts, setFeaturedProducts] = useState<MockProduct[]>([]);
  const [flashSaleProducts, setFlashSaleProducts] = useState<MockProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get top-level categories only
  const topCategories = mockCategories.filter(c => !c.parentId).slice(0, 6);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const [featured, flashSale] = await Promise.all([
          Promise.resolve(getFeaturedProducts().slice(0, 8)),
          Promise.resolve(getFlashSaleProducts().slice(0, 4)),
        ]);
        setFeaturedProducts(featured);
        setFlashSaleProducts(flashSale);
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadProducts();
  }, []);

  const handleAddToCart = (product: MockProduct) => {
    const variant = product.variants[0];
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

  const activeBanner = mockBanners.find(b => b.isActive) || mockBanners[0];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-linear-to-r from-indigo-600 to-purple-600 text-white overflow-hidden">
        <div className="container mx-auto px-4 py-12 sm:py-16 lg:py-20">
          <div className="max-w-xl lg:max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
              {activeBanner?.title || 'Discover Amazing Products'}
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-indigo-100 mb-6 sm:mb-8">
              {activeBanner?.subtitle || 'Shop the latest trends with fast delivery across Bangladesh. Cash on delivery available!'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                href={activeBanner?.link || '/products'}
                className="rounded-full bg-white text-indigo-600 px-6 sm:px-8 py-3 font-semibold hover:bg-gray-100 transition-colors text-center"
              >
                {activeBanner?.cta || 'Shop Now'}
              </Link>
              <Link
                href="/categories"
                className="rounded-full border-2 border-white text-white px-6 sm:px-8 py-3 font-semibold hover:bg-white/10 transition-colors text-center"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative shapes - hidden on very small screens */}
        <div className="hidden sm:block absolute right-0 top-0 h-full w-1/2 opacity-20 pointer-events-none">
          <div className="absolute right-10 lg:right-20 top-10 lg:top-20 h-24 lg:h-40 w-24 lg:w-40 rounded-full bg-white/30" />
          <div className="absolute right-20 lg:right-40 bottom-10 lg:bottom-20 h-32 lg:h-60 w-32 lg:w-60 rounded-full bg-white/20" />
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-4 sm:py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4">
              <span className="text-2xl sm:text-3xl">🚚</span>
              <div>
                <p className="font-semibold text-sm sm:text-base text-gray-900">Fast Delivery</p>
                <p className="text-xs sm:text-sm text-gray-500">Across Bangladesh</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4">
              <span className="text-2xl sm:text-3xl">💳</span>
              <div>
                <p className="font-semibold text-sm sm:text-base text-gray-900">Secure Payment</p>
                <p className="text-xs sm:text-sm text-gray-500">bKash, Nagad, COD</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4">
              <span className="text-2xl sm:text-3xl">↩️</span>
              <div>
                <p className="font-semibold text-sm sm:text-base text-gray-900">Easy Returns</p>
                <p className="text-xs sm:text-sm text-gray-500">7-day return policy</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 p-3 sm:p-4">
              <span className="text-2xl sm:text-3xl">🎧</span>
              <div>
                <p className="font-semibold text-sm sm:text-base text-gray-900">24/7 Support</p>
                <p className="text-xs sm:text-sm text-gray-500">Chat with us anytime</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 sm:py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Shop by Category</h2>
            <Link href="/categories" className="text-sm sm:text-base text-indigo-600 hover:text-indigo-700 font-medium">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {topCategories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="group rounded-xl bg-gray-100 p-3 sm:p-6 text-center hover:bg-indigo-50 transition-colors"
              >
                <div className="mx-auto mb-2 sm:mb-3 flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-white text-xl sm:text-3xl shadow-sm group-hover:shadow-md transition-shadow">
                  {categoryIcons[category.slug] || '📦'}
                </div>
                <h3 className="font-medium sm:font-semibold text-xs sm:text-base text-gray-900 group-hover:text-indigo-600 line-clamp-1">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale */}
      {flashSaleProducts.length > 0 && (
        <section className="py-8 sm:py-12 bg-linear-to-r from-red-500 to-orange-500">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-3 sm:gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  ⚡ Flash Sale
                </h2>
                <div className="flex items-center gap-2 text-white text-sm sm:text-base">
                  <span>Ends in:</span>
                  <CountdownTimer />
                </div>
              </div>
              <Link href="/products?flashSale=true" className="text-sm sm:text-base text-white hover:text-yellow-200 font-medium">
                View All →
              </Link>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="rounded-xl bg-white/20 aspect-3/4 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {flashSaleProducts.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    isFlashSale 
                    onAddToCart={() => handleAddToCart(product)}
                    onAddToWishlist={() => handleToggleWishlist(product)}
                    isInWishlist={isInWishlist(product.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-8 sm:py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Featured Products</h2>
            <Link href="/products?featured=true" className="text-sm sm:text-base text-indigo-600 hover:text-indigo-700 font-medium">
              View All →
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="rounded-xl bg-gray-100 aspect-3/4 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {featuredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToCart={() => handleAddToCart(product)}
                  onAddToWishlist={() => handleToggleWishlist(product)}
                  isInWishlist={isInWishlist(product.id)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-gray-900 py-8 sm:py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-sm sm:text-base text-gray-400 mb-4 sm:mb-6">
            Get the latest updates on new products and upcoming sales
          </p>
          <form className="flex flex-col sm:flex-row max-w-md mx-auto gap-2 sm:gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 rounded-full px-4 sm:px-6 py-3 text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base"
            />
            <button
              type="submit"
              className="rounded-full bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 text-sm sm:text-base"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
