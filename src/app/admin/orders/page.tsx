'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/constants';

// Mock data - replace with API fetch
const mockOrders = [
  { id: '1', orderNumber: 'ORD-ABC123', customer: 'আহমেদ হাসান', phone: '01712345678', total: 2500, itemCount: 3, status: 'PENDING', paymentStatus: 'UNPAID', createdAt: new Date() },
  { id: '2', orderNumber: 'ORD-DEF456', customer: 'ফাতিমা খান', phone: '01812345678', total: 4200, itemCount: 2, status: 'CONFIRMED', paymentStatus: 'PAID', createdAt: new Date() },
  { id: '3', orderNumber: 'ORD-GHI789', customer: 'রহিম উদ্দিন', phone: '01912345678', total: 1800, itemCount: 1, status: 'SHIPPED', paymentStatus: 'UNPAID', createdAt: new Date() },
  { id: '4', orderNumber: 'ORD-JKL012', customer: 'নাজমা বেগম', phone: '01612345678', total: 3500, itemCount: 4, status: 'DELIVERED', paymentStatus: 'PAID', createdAt: new Date() },
  { id: '5', orderNumber: 'ORD-MNO345', customer: 'করিম সাহেব', phone: '01512345678', total: 6200, itemCount: 5, status: 'PENDING', paymentStatus: 'PARTIAL', createdAt: new Date() },
];

const statusTabs = [
  { key: 'ALL', label: 'All Orders', count: 156 },
  { key: 'PENDING', label: 'Pending', count: 23 },
  { key: 'CONFIRMED', label: 'Confirmed', count: 12 },
  { key: 'PROCESSING', label: 'Processing', count: 8 },
  { key: 'SHIPPED', label: 'Shipped', count: 45 },
  { key: 'DELIVERED', label: 'Delivered', count: 60 },
  { key: 'RTO', label: 'RTO', count: 8 },
];

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);

  const filteredOrders = activeTab === 'ALL' 
    ? mockOrders 
    : mockOrders.filter(o => o.status === activeTab);

  const toggleSelectAll = () => {
    if (selectedOrders.length === filteredOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(filteredOrders.map(o => o.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedOrders.includes(id)) {
      setSelectedOrders(selectedOrders.filter(i => i !== id));
    } else {
      setSelectedOrders([...selectedOrders, id]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-500">Manage and fulfill customer orders</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export
          </button>
          <Link 
            href="/orders/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Create Order
          </Link>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-4 overflow-x-auto">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              {tab.label}
              <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                activeTab === tab.key ? 'bg-indigo-100' : 'bg-gray-100'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by order #, phone, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        </div>
        <div className="flex gap-2">
          <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            <option>All Payment Status</option>
            <option>Paid</option>
            <option>Unpaid</option>
            <option>Partial</option>
          </select>
          <select className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>This month</option>
            <option>All time</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedOrders.length > 0 && (
        <div className="flex items-center gap-4 rounded-lg bg-indigo-50 p-4">
          <span className="text-sm font-medium text-indigo-700">
            {selectedOrders.length} orders selected
          </span>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Update Status
          </button>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Print Labels
          </button>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export
          </button>
        </div>
      )}

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-12 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedOrders.length === filteredOrders.length && filteredOrders.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Order
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Customer
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Payment
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Total
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Date
              </th>
              <th className="w-12 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <tr 
                key={order.id} 
                className="hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => window.location.href = `/orders/${order.id}`}
              >
                <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedOrders.includes(order.id)}
                    onChange={() => toggleSelect(order.id)}
                    className="rounded border-gray-300"
                  />
                </td>
                <td className="px-4 py-4">
                  <Link href={`/orders/${order.id}`} className="font-medium text-indigo-600 hover:text-indigo-800">
                    {order.orderNumber}
                  </Link>
                  <p className="text-xs text-gray-500">{order.itemCount} items</p>
                </td>
                <td className="px-4 py-4">
                  <p className="font-medium text-gray-900">{order.customer}</p>
                  <p className="text-sm text-gray-500">{order.phone}</p>
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium bg-${ORDER_STATUS_COLORS[order.status]}-100 text-${ORDER_STATUS_COLORS[order.status]}-700`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                    order.paymentStatus === 'PAID' 
                      ? 'bg-green-100 text-green-700' 
                      : order.paymentStatus === 'PARTIAL'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <span className="font-medium text-gray-900">{formatCurrency(order.total)}</span>
                </td>
                <td className="px-4 py-4 text-right text-sm text-gray-500">
                  {formatRelativeTime(order.createdAt)}
                </td>
                <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                  <button className="text-gray-400 hover:text-gray-600">
                    ⋮
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3">
          <div className="text-sm text-gray-500">
            Showing 1 to {filteredOrders.length} of {filteredOrders.length} results
          </div>
          <div className="flex gap-1">
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50" disabled>
              Previous
            </button>
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-sm text-white">1</button>
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">2</button>
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">3</button>
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
