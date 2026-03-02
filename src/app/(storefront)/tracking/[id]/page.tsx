'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { getOrderById } from '@/mocks/orders';
import type { MockOrder } from '@/mocks/types';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Mock tracking events
const getMockTrackingEvents = (order: MockOrder) => {
  const baseDate = new Date(order.createdAt);
  const events = [
    {
      timestamp: baseDate.toISOString(),
      status: 'Order Placed',
      description: 'Your order has been placed successfully',
      location: 'Fitzy Warehouse',
    },
  ];

  if (['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status)) {
    events.push({
      timestamp: new Date(baseDate.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      status: 'Order Confirmed',
      description: 'Your order has been confirmed and is being prepared',
      location: 'Fitzy Warehouse',
    });
  }

  if (['PROCESSING', 'SHIPPED', 'DELIVERED'].includes(order.status)) {
    events.push({
      timestamp: new Date(baseDate.getTime() + 12 * 60 * 60 * 1000).toISOString(),
      status: 'Processing',
      description: 'Your items are being packed',
      location: 'Fitzy Warehouse',
    });
  }

  if (['SHIPPED', 'DELIVERED'].includes(order.status)) {
    events.push({
      timestamp: new Date(baseDate.getTime() + 24 * 60 * 60 * 1000).toISOString(),
      status: 'Shipped',
      description: 'Your order has been handed to the courier',
      location: 'Dhaka Sorting Center',
    });
    events.push({
      timestamp: new Date(baseDate.getTime() + 28 * 60 * 60 * 1000).toISOString(),
      status: 'In Transit',
      description: 'Your package is on the way',
      location: 'Local Delivery Hub',
    });
  }

  if (order.status === 'DELIVERED') {
    events.push({
      timestamp: new Date(baseDate.getTime() + 48 * 60 * 60 * 1000).toISOString(),
      status: 'Out for Delivery',
      description: 'Your package is out for delivery',
      location: order.shippingAddress.area,
    });
    events.push({
      timestamp: new Date(baseDate.getTime() + 52 * 60 * 60 * 1000).toISOString(),
      status: 'Delivered',
      description: 'Your package has been delivered',
      location: order.shippingAddress.address,
    });
  }

  return events.reverse();
};

export default function TrackingPage({ params }: PageProps) {
  const [order, setOrder] = useState<MockOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [orderId, setOrderId] = useState<string>('');

  useEffect(() => {
    const load = async () => {
      const resolvedParams = await params;
      setOrderId(resolvedParams.id);
      
      await new Promise(resolve => setTimeout(resolve, 500));
      const data = getOrderById(resolvedParams.id);
      setOrder(data || null);
      setLoading(false);
    };
    load();
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="bg-white rounded-xl p-6 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-32" />
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-4 h-4 bg-gray-200 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24" />
                    <div className="h-4 bg-gray-200 rounded w-48" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">📦</span>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h1>
            <p className="text-gray-500 mb-6">
              We couldn&apos;t find tracking info for order: {orderId}
            </p>
            <Link 
              href="/account/orders" 
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const trackingEvents = getMockTrackingEvents(order);
  const latestEvent = trackingEvents[0];

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href={`/orders/${order.id}`} className="text-gray-500 hover:text-gray-700">
            ← Back to Order
          </Link>
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
          Track Order #{order.orderNumber}
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Shipping to: {order.shippingAddress.area}, {order.shippingAddress.city}
        </p>

        {/* Current Status */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${
              order.status === 'DELIVERED' 
                ? 'bg-green-100' 
                : order.status === 'CANCELLED'
                ? 'bg-red-100'
                : 'bg-indigo-100'
            }`}>
              {order.status === 'DELIVERED' ? '✅' : 
               order.status === 'CANCELLED' ? '❌' :
               order.status === 'SHIPPED' ? '🚚' : '📦'}
            </div>
            <div>
              <p className="font-semibold text-gray-900">{latestEvent.status}</p>
              <p className="text-sm text-gray-500">{latestEvent.description}</p>
              <p className="text-xs text-gray-400 mt-1">{formatDate(latestEvent.timestamp)}</p>
            </div>
          </div>
        </div>

        {/* Tracking Timeline */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <h2 className="font-semibold text-gray-900 mb-6">Tracking History</h2>
          
          <div className="space-y-0">
            {trackingEvents.map((event, index) => {
              const isFirst = index === 0;
              const isLast = index === trackingEvents.length - 1;
              
              return (
                <div key={index} className="flex gap-4">
                  {/* Timeline indicator */}
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${isFirst ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                    {!isLast && <div className="w-0.5 h-full min-h-10 bg-gray-200" />}
                  </div>
                  
                  {/* Content */}
                  <div className={`pb-6 ${isFirst ? '' : 'opacity-70'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mb-1">
                      <p className={`font-medium ${isFirst ? 'text-gray-900' : 'text-gray-600'}`}>
                        {event.status}
                      </p>
                      <span className="text-xs text-gray-400">
                        {new Date(event.timestamp).toLocaleString('en-BD', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">{event.description}</p>
                    <p className="text-xs text-gray-400 mt-1">📍 {event.location}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Delivery Address</h2>
          <div className="text-sm text-gray-600">
            <p className="font-medium">{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.phone}</p>
            <p className="mt-2">{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.area}, {order.shippingAddress.city}</p>
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 mb-2">Having issues with your delivery?</p>
          <Link 
            href="/pages/contact" 
            className="text-indigo-600 font-medium hover:underline"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}
