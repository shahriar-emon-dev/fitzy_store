'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils';
import { mockCustomer, getCustomerOrders, mockNotifications } from '@/mocks/orders';
import type { MockOrder } from '@/mocks/types';

// Mock auth state
const isLoggedIn = true;

export default function AccountPage() {
  const [recentOrders, setRecentOrders] = useState<MockOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setRecentOrders(getCustomerOrders().slice(0, 3));
      setLoading(false);
    }, 500);
  }, []);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-md mx-auto px-4 text-center">
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">🔐</span>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Login Required</h1>
            <p className="text-gray-500 mb-6">Please login to access your account</p>
            <Link href="/login" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700">
              Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    'DELIVERED': 'bg-green-100 text-green-800',
    'SHIPPED': 'bg-purple-100 text-purple-800',
    'PROCESSING': 'bg-blue-100 text-blue-800',
    'CONFIRMED': 'bg-indigo-100 text-indigo-800',
    'PENDING': 'bg-yellow-100 text-yellow-800',
    'CANCELLED': 'bg-red-100 text-red-800',
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Account</h1>
            <p className="text-sm text-gray-500">Manage your account and orders</p>
          </div>
          <button className="text-sm text-red-600 hover:underline">
            Logout
          </button>
        </div>

        {/* Profile Summary */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-2xl shrink-0 mx-auto sm:mx-0">
              {mockCustomer.avatar ? '👤' : mockCustomer.name.charAt(0).toUpperCase()}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-lg font-semibold text-gray-900">{mockCustomer.name}</h2>
              <p className="text-sm text-gray-500">{mockCustomer.phone}</p>
              <p className="text-sm text-gray-500">{mockCustomer.email}</p>
            </div>
            <div className="sm:ml-auto flex gap-4 sm:gap-6 justify-center">
              <div className="text-center">
                <p className="text-xl sm:text-2xl font-bold text-indigo-600">{mockCustomer.orderCount}</p>
                <p className="text-xs text-gray-500">Orders</p>
              </div>
              <div className="text-center">
                <p className="text-xl sm:text-2xl font-bold text-indigo-600">{formatCurrency(mockCustomer.totalSpent)}</p>
                <p className="text-xs text-gray-500">Total Spent</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <Link href="/account/orders" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center">
            <span className="text-2xl sm:text-3xl block mb-2">📦</span>
            <p className="font-medium text-sm sm:text-base">My Orders</p>
          </Link>
          <Link href="/account/addresses" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center">
            <span className="text-2xl sm:text-3xl block mb-2">📍</span>
            <p className="font-medium text-sm sm:text-base">Addresses</p>
          </Link>
          <Link href="/wishlist" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center">
            <span className="text-2xl sm:text-3xl block mb-2">❤️</span>
            <p className="font-medium text-sm sm:text-base">Wishlist</p>
          </Link>
          <Link href="/products" className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow text-center">
            <span className="text-2xl sm:text-3xl block mb-2">🛍️</span>
            <p className="font-medium text-sm sm:text-base">Shop</p>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/account/orders" className="text-sm text-indigo-600 hover:underline">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse border rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <div className="h-4 w-32 bg-gray-200 rounded"></div>
                    <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <span className="text-4xl block mb-2">📦</span>
              <p>No orders yet</p>
              <Link href="/products" className="text-indigo-600 hover:underline text-sm">
                Start shopping →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Link 
                  key={order.id} 
                  href={`/orders/${order.id}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg hover:border-indigo-200 hover:bg-indigo-50/50 transition-colors gap-2 sm:gap-4"
                >
                  <div>
                    <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                    <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor[order.status]}`}>
                      {order.status}
                    </span>
                    <span className="font-semibold">{formatCurrency(order.total)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Notifications</h2>
          <div className="space-y-3">
            {mockNotifications.slice(0, 4).map((notif) => (
              <div 
                key={notif.id} 
                className={`p-3 rounded-lg border ${notif.isRead ? 'bg-gray-50' : 'bg-indigo-50 border-indigo-200'}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">
                    {notif.type === 'ORDER' ? '📦' : notif.type === 'PROMO' ? '🎉' : '🔔'}
                  </span>
                  <div className="flex-1">
                    <p className={`text-sm ${notif.isRead ? 'text-gray-700' : 'font-medium text-gray-900'}`}>
                      {notif.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{notif.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(notif.createdAt)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
