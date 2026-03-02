'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

// Mock data
const mockStockItems = [
  { id: '1', product: 'Premium Cotton T-Shirt', variant: 'Black - M', sku: 'TS-BLK-M', stock: 150, reserved: 10, threshold: 20, warehouse: 'Main Warehouse', costPrice: 350 },
  { id: '2', product: 'Premium Cotton T-Shirt', variant: 'Black - L', sku: 'TS-BLK-L', stock: 85, reserved: 5, threshold: 20, warehouse: 'Main Warehouse', costPrice: 350 },
  { id: '3', product: 'Denim Jeans Slim', variant: 'Blue - 32', sku: 'DJ-BLU-32', stock: 5, reserved: 2, threshold: 15, warehouse: 'Main Warehouse', costPrice: 650 },
  { id: '4', product: 'Summer Dress Floral', variant: 'Pink - S', sku: 'SD-PNK-S', stock: 0, reserved: 0, threshold: 10, warehouse: 'Main Warehouse', costPrice: 550 },
  { id: '5', product: 'Wireless Earbuds', variant: 'Default', sku: 'WE-001', stock: 45, reserved: 8, threshold: 15, warehouse: 'Main Warehouse', costPrice: 1200 },
  { id: '6', product: 'Sports Shoes Running', variant: 'Red - 42', sku: 'SR-RED-42', stock: 3, reserved: 1, threshold: 10, warehouse: 'Main Warehouse', costPrice: 1800 },
];

const warehouses = ['All Warehouses', 'Main Warehouse', 'Outlet Store'];

export default function InventoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('All Warehouses');
  const [stockFilter, setStockFilter] = useState('All');
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<typeof mockStockItems[0] | null>(null);

  const getStockStatus = (stock: number, threshold: number) => {
    if (stock === 0) return { label: 'Out of Stock', color: 'red', priority: 0 };
    if (stock <= threshold) return { label: 'Low Stock', color: 'yellow', priority: 1 };
    return { label: 'In Stock', color: 'green', priority: 2 };
  };

  const filteredItems = mockStockItems.filter(item => {
    const status = getStockStatus(item.stock, item.threshold);
    if (stockFilter === 'Low' && status.priority !== 1) return false;
    if (stockFilter === 'Out' && status.priority !== 0) return false;
    return true;
  });

  const totalValue = mockStockItems.reduce((sum, item) => sum + (item.stock * item.costPrice), 0);
  const lowStockCount = mockStockItems.filter(i => i.stock <= i.threshold && i.stock > 0).length;
  const outOfStockCount = mockStockItems.filter(i => i.stock === 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500">Track and manage your stock levels</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export
          </button>
          <Link 
            href="/inventory/adjust"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Adjust Stock
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total SKUs</p>
          <p className="text-2xl font-bold text-gray-900">{mockStockItems.length}</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Value</p>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalValue)}</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-yellow-600">{lowStockCount}</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">{outOfStockCount}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4 p-4 bg-gray-50 rounded-xl">
        <Link href="/inventory/ledger" className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 border border-gray-200">
          📋 Stock Ledger
        </Link>
        <Link href="/procurement" className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 border border-gray-200">
          📦 Purchase Orders
        </Link>
        <Link href="/inventory/alerts" className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 border border-gray-200">
          🔔 Stock Alerts
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by product, SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {warehouses.map((wh) => (
              <option key={wh}>{wh}</option>
            ))}
          </select>
          <select 
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="All">All Stock</option>
            <option value="Low">Low Stock Only</option>
            <option value="Out">Out of Stock Only</option>
          </select>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Product / Variant
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                SKU
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Warehouse
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Available
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Reserved
              </th>
              <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                Total
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="w-20 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredItems.map((item) => {
              const stockStatus = getStockStatus(item.stock, item.threshold);
              const available = item.stock - item.reserved;
              return (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{item.product}</p>
                      <p className="text-sm text-gray-500">{item.variant}</p>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500 font-mono">
                    {item.sku}
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">
                    {item.warehouse}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className={`font-bold ${available > 0 ? 'text-gray-900' : 'text-red-600'}`}>
                      {available}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center text-gray-500">
                    {item.reserved}
                  </td>
                  <td className="px-4 py-4 text-center font-medium text-gray-900">
                    {item.stock}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-${stockStatus.color}-100 text-${stockStatus.color}-700`}>
                      {stockStatus.label}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem(item);
                        setShowAdjustModal(true);
                      }}
                      className="rounded-lg border border-gray-300 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Adjust
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3">
          <div className="text-sm text-gray-500">
            Showing 1 to {filteredItems.length} of {filteredItems.length} results
          </div>
          <div className="flex gap-1">
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50" disabled>
              Previous
            </button>
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-sm text-white">1</button>
            <button className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Adjust Modal Placeholder */}
      {showAdjustModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Adjust Stock</h3>
            <p className="text-sm text-gray-500 mb-4">
              {selectedItem.product} - {selectedItem.variant}
            </p>
            <p className="text-sm text-gray-500 mb-4">Current stock: {selectedItem.stock}</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adjustment Type</label>
                <select className="w-full rounded-lg border border-gray-300 px-3 py-2">
                  <option>Add Stock</option>
                  <option>Remove Stock</option>
                  <option>Set Stock</option>
                  <option>Damage</option>
                  <option>Return</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input type="number" className="w-full rounded-lg border border-gray-300 px-3 py-2" placeholder="0" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                <textarea className="w-full rounded-lg border border-gray-300 px-3 py-2" rows={2} placeholder="Reason for adjustment..." />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button 
                onClick={() => setShowAdjustModal(false)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                Save Adjustment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
