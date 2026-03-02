'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/hooks/useStore';
import { formatCurrency, cn } from '@/lib/utils';

export function CartDrawer() {
  const { cart, isCartOpen, toggleCart, removeFromCart, updateQuantity, getCartTotal, getCartCount } = useCart();

  // Prevent body scroll when open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isCartOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleCart(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [toggleCart]);

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-60 transition-opacity"
        onClick={() => toggleCart(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed right-0 top-0 h-full w-full max-w-md bg-white z-70 shadow-2xl',
          'transform transition-transform duration-300 ease-out',
          'flex flex-col',
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            🛒 Shopping Cart
            <span className="text-sm text-gray-500">({getCartCount()} items)</span>
          </h2>
          <button
            onClick={() => toggleCart(false)}
            className="p-2 hover:bg-gray-100 rounded-full text-2xl"
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <span className="text-6xl mb-4">🛒</span>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Your cart is empty</h3>
              <p className="text-gray-500 mb-4">Add items to get started</p>
              <button
                onClick={() => toggleCart(false)}
                className="rounded-full bg-indigo-600 px-6 py-2 text-white font-medium hover:bg-indigo-700"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-lg border p-3 bg-gray-50"
                >
                  {/* Product Image */}
                  <div className="w-20 h-20 bg-white rounded-lg flex items-center justify-center text-3xl shrink-0 border">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        width={80}
                        height={80}
                        className="object-cover rounded-lg"
                      />
                    ) : (
                      '🛍️'
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={() => toggleCart(false)}
                      className="font-medium text-gray-900 hover:text-indigo-600 line-clamp-1"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-sm text-gray-500">{item.variantName}</p>
                    
                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Controls */}
                      <div className="flex items-center border rounded-lg bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-l-lg"
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-r-lg"
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </button>
                      </div>

                      {/* Price */}
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 text-sm mt-2 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t p-4 space-y-4 bg-gray-50">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-xl font-bold text-gray-900">{formatCurrency(getCartTotal())}</span>
            </div>
            <p className="text-xs text-gray-500">Shipping calculated at checkout</p>

            {/* Actions */}
            <div className="space-y-2">
              <Link
                href="/checkout"
                onClick={() => toggleCart(false)}
                className="block w-full text-center rounded-full bg-indigo-600 py-3 text-white font-semibold hover:bg-indigo-700"
              >
                Checkout
              </Link>
              <Link
                href="/cart"
                onClick={() => toggleCart(false)}
                className="block w-full text-center rounded-full border border-gray-300 py-3 text-gray-700 font-medium hover:bg-gray-100"
              >
                View Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
