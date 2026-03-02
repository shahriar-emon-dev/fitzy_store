'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { useCart, useWishlist, useNotifications } from '@/hooks/useStore';
import { getProductById } from '@/mocks/products';
import { useEffect, useState } from 'react';
import type { MockProduct, MockWishlistItem } from '@/mocks/types';

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showNotification } = useNotifications();
  const [products, setProducts] = useState<Map<string, MockProduct>>(new Map());

  // Load full product data for wishlist items
  useEffect(() => {
    const loadProducts = async () => {
      const productMap = new Map<string, MockProduct>();
      for (const item of wishlist) {
        const product = await getProductById(item.productId);
        if (product) {
          productMap.set(item.productId, product);
        }
      }
      setProducts(productMap);
    };
    loadProducts();
  }, [wishlist]);

  const handleAddToCart = (item: MockWishlistItem) => {
    const product = products.get(item.productId);
    const variant = product?.variants[0];
    
    if (!product || !variant || variant.stock === 0) {
      showNotification('This item is currently out of stock', 'error');
      return;
    }

    addToCart(product, variant, 1);
    showNotification(`${item.productName} added to cart`, 'success');
  };

  const handleRemove = (productId: string, name: string) => {
    removeFromWishlist(productId);
    showNotification(`${name} removed from wishlist`, 'info');
  };

  const handleClearWishlist = () => {
    wishlist.forEach(item => removeFromWishlist(item.productId));
    showNotification('Wishlist cleared', 'info');
  };

  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl sm:text-8xl mb-4">💝</div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-6">Save items you love for later!</p>
          <Link 
            href="/products" 
            className="inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white font-semibold hover:bg-indigo-700 transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Wishlist</h1>
            <p className="text-sm text-gray-500">{wishlist.length} items saved</p>
          </div>
          <button
            onClick={handleClearWishlist}
            className="text-sm text-red-500 hover:text-red-600"
          >
            Clear All
          </button>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {wishlist.map((item) => {
            const product = products.get(item.productId);
            const inStock = item.inStock && (product?.stock ?? 0) > 0;
            const hasDiscount = item.compareAtPrice && item.compareAtPrice > item.price;
            const discountPercent = hasDiscount 
              ? Math.round((1 - item.price / item.compareAtPrice!) * 100) 
              : 0;

            return (
              <div 
                key={item.productId}
                className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all relative"
              >
                {/* Image */}
                <Link href={`/products/${item.productSlug}`} className="block">
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl text-gray-300">
                        🛍️
                      </div>
                    )}
                    {hasDiscount && discountPercent > 0 && (
                      <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                        -{discountPercent}%
                      </span>
                    )}
                    {!inStock && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="bg-white text-gray-900 px-2 py-1 rounded text-xs font-medium">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                {/* Remove button */}
                <button
                  onClick={() => handleRemove(item.productId, item.productName)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors z-10"
                  aria-label="Remove from wishlist"
                >
                  ❤️
                </button>

                {/* Info */}
                <div className="p-3 sm:p-4">
                  <Link href={`/products/${item.productSlug}`}>
                    <h3 className="font-medium text-sm sm:text-base text-gray-900 line-clamp-2 group-hover:text-indigo-600 transition-colors min-h-10">
                      {item.productName}
                    </h3>
                  </Link>
                  
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className="font-bold text-sm sm:text-base text-gray-900">
                      {formatCurrency(item.price)}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs sm:text-sm text-gray-400 line-through">
                        {formatCurrency(item.compareAtPrice!)}
                      </span>
                    )}
                  </div>

                  {/* Add to Cart */}
                  <button
                    onClick={() => handleAddToCart(item)}
                    disabled={!inStock}
                    className="mt-3 w-full py-2 px-3 text-xs sm:text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800"
                  >
                    {inStock ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Shopping */}
        <div className="mt-6 sm:mt-8 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium"
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
