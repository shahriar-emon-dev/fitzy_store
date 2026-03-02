'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import { useCart, useNotifications } from '@/hooks/useStore';
import { shippingOptions, paymentMethods } from '@/mocks/orders';
interface FormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  city: string;
  shippingOptionId: string;
  paymentMethodId: string;
  note: string;
  mfsNumber?: string;
  transactionId?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart: cartItems, getCartTotal, clearCart } = useCart();
  const { showNotification } = useNotifications();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    phone: '',
    email: '',
    address: '',
    area: '',
    city: 'Dhaka',
    shippingOptionId: shippingOptions[0].id,
    paymentMethodId: 'pay-1', // COD
    note: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const selectedShipping = shippingOptions.find(o => o.id === formData.shippingOptionId) || shippingOptions[0];
  const selectedPayment = paymentMethods.find(p => p.id === formData.paymentMethodId) || paymentMethods[0];
  
  const subtotal = getCartTotal();
  const shippingCost = selectedShipping.price;
  const total = subtotal + shippingCost;

  // Redirect to cart if empty
  useEffect(() => {
    if (cartItems.length === 0) {
      router.push('/cart');
    }
  }, [cartItems.length, router]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    else if (!/^01[3-9]\d{8}$/.test(formData.phone)) newErrors.phone = 'Invalid phone number (01XXXXXXXXX)';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.area.trim()) newErrors.area = 'Area is required';

    // MFS validation (bKash, Nagad, Rocket)
    if (selectedPayment.type !== 'COD') {
      if (!formData.mfsNumber?.trim()) newErrors.mfsNumber = 'Phone number is required';
      if (!formData.transactionId?.trim()) newErrors.transactionId = 'Transaction ID is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate order placement
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Generate order ID
    const orderId = `ORD${Date.now().toString().slice(-8)}`;
    
    clearCart();
    showNotification('Order placed successfully!', 'success');
    
    // Redirect to order confirmation (using query params for demo)
    router.push(`/orders/${orderId}?success=true`);
  };

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  if (cartItems.length === 0) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8 pb-24 lg:pb-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 sm:mb-8">
          <Link href="/cart" className="text-gray-500 hover:text-gray-700">
            ← Back
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Checkout</h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-8">
            {/* Left Column: Forms */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {/* Contact Info */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Contact Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={(e) => updateField('name', e.target.value)}
                      className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base ${
                        errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="আপনার নাম" 
                    />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                      <input 
                        type="tel" 
                        value={formData.phone} 
                        onChange={(e) => updateField('phone', e.target.value)}
                        className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base ${
                          errors.phone ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="01XXXXXXXXX" 
                      />
                      {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input 
                        type="email" 
                        value={formData.email} 
                        onChange={(e) => updateField('email', e.target.value)}
                        className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base ${
                          errors.email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="email@example.com" 
                      />
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Shipping Address</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Address *</label>
                    <textarea 
                      value={formData.address} 
                      onChange={(e) => updateField('address', e.target.value)}
                      className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base ${
                        errors.address ? 'border-red-500' : 'border-gray-300'
                      }`}
                      rows={2} 
                      placeholder="House/Road/Block details" 
                    />
                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Area *</label>
                      <input 
                        type="text" 
                        value={formData.area} 
                        onChange={(e) => updateField('area', e.target.value)}
                        className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base ${
                          errors.area ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Mirpur, Dhanmondi, etc." 
                      />
                      {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <input 
                        type="text" 
                        value={formData.city} 
                        onChange={(e) => updateField('city', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base" 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery Option */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Delivery Option</h2>
                <div className="space-y-2 sm:space-y-3">
                  {shippingOptions.map((option) => (
                    <label 
                      key={option.id}
                      className={`flex items-center justify-between p-3 sm:p-4 rounded-lg border cursor-pointer transition-colors ${
                        formData.shippingOptionId === option.id 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input 
                          type="radio" 
                          name="shipping" 
                          checked={formData.shippingOptionId === option.id}
                          onChange={() => updateField('shippingOptionId', option.id)}
                          className="text-indigo-600"
                        />
                        <div>
                          <span className="font-medium text-sm sm:text-base">{option.name}</span>
                          <p className="text-xs sm:text-sm text-gray-500">{option.estimatedDays}</p>
                        </div>
                      </div>
                      <span className="font-semibold text-sm sm:text-base">{formatCurrency(option.price)}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
                <div className="space-y-2 sm:space-y-3">
                  {paymentMethods.map((method) => (
                    <label 
                      key={method.id}
                      className={`flex items-center gap-3 p-3 sm:p-4 rounded-lg border cursor-pointer transition-colors ${
                        formData.paymentMethodId === method.id 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="payment" 
                        checked={formData.paymentMethodId === method.id}
                        onChange={() => updateField('paymentMethodId', method.id)}
                        className="text-indigo-600"
                      />
                      <span className="text-xl sm:text-2xl">
                        {method.icon}
                      </span>
                      <div>
                        <p className="font-medium text-sm sm:text-base">{method.name}</p>
                        <p className="text-xs sm:text-sm text-gray-500">
                          {method.description}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>

                {/* MFS Payment Details */}
                {selectedPayment.type !== 'COD' && (
                  <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 mb-3">
                      <strong>Instructions:</strong> Send {formatCurrency(total)} to {selectedPayment.accountNumber} ({selectedPayment.name}). Then enter your details:
                    </p>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Your {selectedPayment.name} Number *</label>
                        <input 
                          type="tel"
                          value={formData.mfsNumber || ''}
                          onChange={(e) => updateField('mfsNumber', e.target.value)}
                          className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm ${
                            errors.mfsNumber ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="01XXXXXXXXX"
                        />
                        {errors.mfsNumber && <p className="text-red-500 text-xs mt-1">{errors.mfsNumber}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Transaction ID *</label>
                        <input 
                          type="text"
                          value={formData.transactionId || ''}
                          onChange={(e) => updateField('transactionId', e.target.value)}
                          className={`w-full rounded-lg border px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm ${
                            errors.transactionId ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="TrxID from SMS"
                        />
                        {errors.transactionId && <p className="text-red-500 text-xs mt-1">{errors.transactionId}</p>}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Note */}
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Order Note (Optional)</h2>
                <textarea 
                  value={formData.note} 
                  onChange={(e) => updateField('note', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm sm:text-base"
                  rows={2} 
                  placeholder="Any special instructions for your order" 
                />
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:sticky lg:top-4 h-fit">
              <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
                <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
                
                {/* Cart Items */}
                <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                      <div className="w-14 h-14 bg-gray-100 rounded-lg shrink-0 overflow-hidden relative">
                        {item.imageUrl ? (
                          <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl text-gray-300">🛍️</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.productName}</p>
                        <p className="text-xs text-gray-500">{item.variantName} × {item.quantity}</p>
                      </div>
                      <span className="text-sm font-medium">{formatCurrency(item.unitPrice * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping ({selectedShipping.name})</span>
                    <span>{formatCurrency(shippingCost)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base sm:text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className="text-indigo-600">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Place Order Button (Desktop) */}
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="hidden lg:block w-full rounded-lg bg-indigo-600 py-3 text-white font-semibold hover:bg-indigo-700 transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Mobile Sticky Place Order */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 lg:hidden z-30">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Total</span>
          <span className="text-lg font-bold text-indigo-600">{formatCurrency(total)}</span>
        </div>
        <button 
          type="submit"
          form="checkout-form"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full rounded-lg bg-indigo-600 py-3 text-white font-semibold active:bg-indigo-800 disabled:opacity-50"
        >
          {isSubmitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </div>
    </div>
  );
}
