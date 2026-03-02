'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import { useCart, useNotifications } from '@/hooks/useStore';
import { shippingOptions } from '@/mocks/orders';

export default function CartPage() {
  const { cart: cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal } = useCart();
  const { showNotification } = useNotifications();
  const [selectedShipping, setSelectedShipping] = useState(shippingOptions[0]);

  const subtotal = getCartTotal();
  const total = subtotal + selectedShipping.price;

  const handleRemoveItem = (productId: string, name: string) => {
    removeFromCart(productId);
    showNotification(`${name} removed from cart`, 'info');
  };

  const handleClearCart = () => {
    clearCart();
    showNotification('Cart cleared', 'info');
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl sm:text-8xl mb-4">🛒</div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some products to get started!</p>
          <Link 
            href="/products" 
            className="inline-block rounded-lg bg-indigo-600 px-6 py-3 text-white font-semibold hover:bg-indigo-700 transition-colors"
          >
            Continue Shopping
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
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Shopping Cart ({cartItems.length})
          </h1>
          <button
            onClick={handleClearCart}
            className="text-sm text-red-500 hover:text-red-600"
          >
            Clear All
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {cartItems.map((item) => (
              <div 
                key={`${item.productId}-${item.variantId}`} 
                className="bg-white rounded-xl p-4 sm:p-6 shadow-sm"
              >
                <div className="flex gap-3 sm:gap-4">
                  {/* Image */}
                  <Link href={`/products/${item.productSlug}`} className="shrink-0">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-lg overflow-hidden relative">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl sm:text-3xl text-gray-300">
                          🛍️
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link 
                      href={`/products/${item.productSlug}`}
                      className="font-medium text-sm sm:text-base text-gray-900 hover:text-indigo-600 line-clamp-2"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{item.variantName}</p>
                    
                    {/* Price (mobile) */}
                    <p className="font-bold text-sm sm:text-base mt-2 sm:hidden">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center gap-3 mt-2 sm:mt-3">
                      {/* Quantity */}
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 sm:px-3 py-1 text-gray-600 hover:bg-gray-100 text-sm"
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="px-2 sm:px-3 py-1 text-sm font-medium min-w-8 text-center">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 sm:px-3 py-1 text-gray-600 hover:bg-gray-100 text-sm"
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </button>
                      </div>
                      {/* Remove */}
                      <button 
                        onClick={() => handleRemoveItem(item.id, item.productName)}
                        className="text-red-500 hover:text-red-600 text-xs sm:text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Price (desktop) */}
                  <div className="hidden sm:block text-right">
                    <p className="font-bold text-gray-900">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-xs text-gray-500">
                        {formatCurrency(item.unitPrice)} each
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Continue Shopping */}
            <div className="hidden sm:block">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:sticky lg:top-4 h-fit">
            <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
              <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>

              {/* Shipping Options */}
              <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                <p className="text-sm font-medium text-gray-700">Delivery Method</p>
                {shippingOptions.map((opt) => (
                  <label 
                    key={opt.id} 
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedShipping.id === opt.id 
                        ? 'border-indigo-600 bg-indigo-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input 
                        type="radio" 
                        checked={selectedShipping.id === opt.id} 
                        onChange={() => setSelectedShipping(opt)}
                        className="text-indigo-600"
                      />
                      <div>
                        <span className="text-sm font-medium">{opt.name}</span>
                        <p className="text-xs text-gray-500">{opt.estimatedDays}</p>
                      </div>
                    </div>
                    <span className="text-sm font-medium">{formatCurrency(opt.price)}</span>
                  </label>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal ({cartItems.length} items)</span>
                  <span className="font-medium">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">{formatCurrency(selectedShipping.price)}</span>
                </div>
                <div className="flex justify-between font-bold text-base sm:text-lg pt-2 border-t">
                  <span>Total</span>
                  <span className="text-indigo-600">{formatCurrency(total)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link 
                href="/checkout" 
                className="block w-full text-center rounded-lg bg-indigo-600 py-3 text-white font-semibold hover:bg-indigo-700 transition-colors mt-4 sm:mt-6"
              >
                Proceed to Checkout
              </Link>

              {/* Payment Methods */}
              <div className="mt-4 pt-4 border-t">
                <p className="text-xs text-gray-500 text-center mb-2">We accept</p>
                <div className="flex justify-center gap-2">
                  <span className="rounded bg-pink-500 px-2 py-1 text-xs font-bold text-white">bKash</span>
                  <span className="rounded bg-orange-500 px-2 py-1 text-xs font-bold text-white">Nagad</span>
                  <span className="rounded bg-gray-600 px-2 py-1 text-xs font-bold text-white">COD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Checkout */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 lg:hidden z-30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Total</span>
          <span className="text-lg font-bold text-indigo-600">{formatCurrency(total)}</span>
        </div>
        <Link 
          href="/checkout" 
          className="block w-full text-center rounded-lg bg-indigo-600 py-3 text-white font-semibold active:bg-indigo-800"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
