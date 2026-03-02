'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getOrderById } from '@/mocks/orders';
import type { MockOrder } from '@/mocks/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Order status configuration
const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
  'PENDING': { label: 'Order Placed', color: 'bg-yellow-100 text-yellow-800', icon: '📝' },
  'CONFIRMED': { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: '✓' },
  'PROCESSING': { label: 'Processing', color: 'bg-indigo-100 text-indigo-800', icon: '⚙️' },
  'SHIPPED': { label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: '🚚' },
  'DELIVERED': { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: '✅' },
  'CANCELLED': { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: '❌' },
};

// Timeline steps
const timelineSteps = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'PROCESSING', label: 'Processing' },
  { status: 'SHIPPED', label: 'Shipped' },
  { status: 'DELIVERED', label: 'Delivered' },
];

function getStepIndex(status: string): number {
  return timelineSteps.findIndex(s => s.status === status);
}

export default function OrderDetailPage({ params }: PageProps) {
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';
  
  const [order, setOrder] = useState<MockOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderId, setOrderId] = useState<string>('');

  useEffect(() => {
    const load = async () => {
      const resolvedParams = await params;
      setOrderId(resolvedParams.id);
      
      try {
        const data = getOrderById(resolvedParams.id);
        setOrder(data || null);
      } catch (error) {
        console.error('Failed to load order:', error);
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
            <div className="h-48 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  // For new orders that aren't in mock data
  if (!order && isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          {/* Success Banner */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 sm:p-8 mb-8 text-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl sm:text-4xl">✓</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-green-800 mb-2">Order Placed Successfully!</h1>
            <p className="text-green-700 mb-2">Thank you for your order</p>
            <p className="text-sm text-green-600">Order ID: <span className="font-mono font-semibold">{orderId}</span></p>
          </div>

          {/* Order Created Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">What happens next?</h2>
            <div className="space-y-4 text-sm">
              <div className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-semibold">1</span>
                <div>
                  <p className="font-medium text-gray-900">Order Confirmation</p>
                  <p className="text-gray-500">You will receive an SMS confirmation shortly</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-semibold">2</span>
                <div>
                  <p className="font-medium text-gray-900">Processing</p>
                  <p className="text-gray-500">Our team will process your order within 24 hours</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-semibold">3</span>
                <div>
                  <p className="font-medium text-gray-900">Shipping</p>
                  <p className="text-gray-500">You&apos;ll receive tracking info when your order ships</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 font-semibold">4</span>
                <div>
                  <p className="font-medium text-gray-900">Delivery</p>
                  <p className="text-gray-500">Estimated delivery: Within 3-5 business days</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link 
              href="/products" 
              className="flex-1 text-center bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Continue Shopping
            </Link>
            <Link 
              href="/account/orders" 
              className="flex-1 text-center border border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
            >
              View All Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Order not found
  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">🔍</span>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h1>
            <p className="text-gray-500 mb-6">We couldn&apos;t find an order with ID: {orderId}</p>
            <Link href="/products" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStatus = statusConfig[order.status] || statusConfig['PENDING'];
  const currentStepIndex = getStepIndex(order.status);
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <Link href="/account/orders" className="text-indigo-600 text-sm hover:underline mb-2 block">
              ← Back to Orders
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
            <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${currentStatus.color}`}>
            <span>{currentStatus.icon}</span>
            {currentStatus.label}
          </span>
        </div>

        {/* Order Timeline */}
        {!isCancelled && (
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
            <h2 className="font-semibold text-gray-900 mb-6">Order Status</h2>
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute top-4 left-4 right-4 h-1 bg-gray-200 rounded sm:left-8 sm:right-8">
                <div 
                  className="h-full bg-indigo-600 rounded transition-all duration-300"
                  style={{ width: `${(currentStepIndex / (timelineSteps.length - 1)) * 100}%` }}
                />
              </div>
              
              {/* Steps */}
              <div className="relative flex justify-between">
                {timelineSteps.map((step, index) => {
                  const isCompleted = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;
                  
                  return (
                    <div key={step.status} className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold z-10 ${
                        isCompleted 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-gray-200 text-gray-500'
                      } ${isCurrent ? 'ring-4 ring-indigo-100' : ''}`}>
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <span className={`mt-2 text-xs sm:text-sm text-center ${
                        isCompleted ? 'text-indigo-600 font-medium' : 'text-gray-500'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Shipping Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Shipping Address</h2>
            <p className="text-sm text-gray-600">
              {order.shippingAddress.name}<br />
              {order.shippingAddress.phone}<br />
              {order.shippingAddress.address}<br />
              {order.shippingAddress.area}, {order.shippingAddress.city}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-3">Payment Info</h2>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{order.paymentMethod}</span><br />
              Status: <span className={order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-yellow-600'}>
                {order.paymentStatus}
              </span>
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0 last:pb-0">
                <div className="w-16 h-16 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center text-2xl">
                  🛍️
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 line-clamp-1">{item.productName}</p>
                  <p className="text-sm text-gray-500">{item.variantName}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(item.unitPrice)} each</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Shipping</span>
              <span>{formatCurrency(order.shippingCost)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base pt-2 border-t">
              <span>Total</span>
              <span className="text-indigo-600">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          {order.status === 'SHIPPED' && (
            <Link 
              href={`/tracking/${order.id}`}
              className="flex-1 text-center bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Track Order
            </Link>
          )}
          <Link 
            href="/products" 
            className="flex-1 text-center border border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Continue Shopping
          </Link>
          {(order.status === 'PENDING' || order.status === 'CONFIRMED') && (
            <button 
              className="flex-1 text-center border border-red-300 text-red-600 font-semibold py-3 px-6 rounded-lg hover:bg-red-50 transition-colors"
              onClick={() => alert('Cancel order feature - Coming soon')}
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
