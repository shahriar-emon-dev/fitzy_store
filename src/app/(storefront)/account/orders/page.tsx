'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils';
import { getCustomerOrders } from '@/mocks/orders';
import type { MockOrder } from '@/mocks/types';

const statusConfig: Record<string, { label: string; color: string; icon: string }> = {
  'PENDING': { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
  'CONFIRMED': { label: 'Confirmed', color: 'bg-blue-100 text-blue-800', icon: '✓' },
  'PROCESSING': { label: 'Processing', color: 'bg-indigo-100 text-indigo-800', icon: '⚙️' },
  'SHIPPED': { label: 'Shipped', color: 'bg-purple-100 text-purple-800', icon: '🚚' },
  'DELIVERED': { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: '✅' },
  'CANCELLED': { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: '❌' },
};

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<MockOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setOrders(getCustomerOrders());
      setLoading(false);
    }, 500);
  }, []);

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(o => o.status === filter);

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/account" className="text-gray-500 hover:text-gray-700">
            ← Back
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Orders</h1>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === 'all' 
                ? 'bg-indigo-600 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            All ({orders.length})
          </button>
          {Object.entries(statusConfig).map(([status, config]) => {
            const count = statusCounts[status] || 0;
            if (count === 0) return null;
            return (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  filter === status 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {config.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 sm:p-6 shadow-sm animate-pulse">
                <div className="flex justify-between mb-4">
                  <div className="h-5 w-36 bg-gray-200 rounded"></div>
                  <div className="h-6 w-20 bg-gray-200 rounded-full"></div>
                </div>
                <div className="h-4 w-28 bg-gray-200 rounded mb-4"></div>
                <div className="flex gap-3">
                  <div className="h-16 w-16 bg-gray-200 rounded"></div>
                  <div className="flex-1">
                    <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm">
            <span className="text-5xl block mb-4">📦</span>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">No orders found</h2>
            <p className="text-gray-500 mb-6">
              {filter === 'all' 
                ? "You haven't placed any orders yet" 
                : `No ${statusConfig[filter]?.label.toLowerCase()} orders`}
            </p>
            <Link 
              href="/products" 
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const status = statusConfig[order.status] || statusConfig['PENDING'];
              
              return (
                <Link 
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block bg-white rounded-xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Order Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                      <p className="font-semibold text-gray-900">Order #{order.orderNumber}</p>
                      <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                    </div>
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${status.color} w-fit`}>
                      <span>{status.icon}</span>
                      {status.label}
                    </span>
                  </div>

                  {/* Order Items Preview */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {order.items.slice(0, 3).map((item) => (
                      <div 
                        key={item.id}
                        className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-lg flex items-center justify-center text-xl"
                        title={item.productName}
                      >
                        🛍️
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-lg flex items-center justify-center text-sm text-gray-500 font-medium">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>

                  {/* Order Footer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 border-t">
                    <p className="text-sm text-gray-500">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                    </p>
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="text-lg font-bold text-gray-900">{formatCurrency(order.total)}</span>
                      <span className="text-sm text-indigo-600 hover:underline">View Details →</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
