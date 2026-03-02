'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

// Mock data - replace with API fetch
const mockProducts = [
  { id: '1', name: 'Premium Cotton T-Shirt', sku: 'TS-001', image: null, category: 'Men', price: 799, stock: 150, status: 'ACTIVE' },
  { id: '2', name: 'Denim Jeans Slim Fit', sku: 'DJ-002', image: null, category: 'Men', price: 1499, stock: 85, status: 'ACTIVE' },
  { id: '3', name: 'Summer Floral Dress', sku: 'SD-003', image: null, category: 'Women', price: 1299, stock: 0, status: 'ACTIVE' },
  { id: '4', name: 'Wireless Earbuds Pro', sku: 'WE-004', image: null, category: 'Electronics', price: 2499, stock: 45, status: 'ACTIVE' },
  { id: '5', name: 'Sports Running Shoes', sku: 'RS-005', image: null, category: 'Sports', price: 3999, stock: 5, status: 'ACTIVE' },
  { id: '6', name: 'Leather Wallet Classic', sku: 'LW-006', image: null, category: 'Accessories', price: 999, stock: 200, status: 'DRAFT' },
];

const categories = ['All Categories', 'Men', 'Women', 'Electronics', 'Sports', 'Accessories', 'Home & Living'];
const statuses = ['All Status', 'Active', 'Draft', 'Archived'];

export default function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedStatus, setSelectedStatus] = useState('All Status');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const toggleSelectAll = () => {
    if (selectedProducts.length === mockProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(mockProducts.map(p => p.id));
    }
  };

  const toggleSelect = (id: string) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts(selectedProducts.filter(i => i !== id));
    } else {
      setSelectedProducts([...selectedProducts, id]);
    }
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: 'Out of Stock', color: 'red' };
    if (stock <= 10) return { label: 'Low Stock', color: 'yellow' };
    return { label: 'In Stock', color: 'green' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-500">Manage your product catalog</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Import
          </button>
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export
          </button>
          <Link 
            href="/products/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="text-2xl font-bold text-gray-900">1,234</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Active</p>
          <p className="text-2xl font-bold text-green-600">1,150</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Low Stock</p>
          <p className="text-2xl font-bold text-yellow-600">23</p>
        </div>
        <div className="rounded-xl bg-white p-4 border border-gray-100">
          <p className="text-sm text-gray-500">Out of Stock</p>
          <p className="text-2xl font-bold text-red-600">8</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 pl-10 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {categories.map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
          <div className="flex rounded-lg border border-gray-300 overflow-hidden">
            <button 
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 ${viewMode === 'list' ? 'bg-gray-100' : 'bg-white'}`}
            >
              ☰
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-gray-100' : 'bg-white'}`}
            >
              ⊞
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="flex items-center gap-4 rounded-lg bg-indigo-50 p-4">
          <span className="text-sm font-medium text-indigo-700">
            {selectedProducts.length} products selected
          </span>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Edit
          </button>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Change Status
          </button>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50">
            Delete
          </button>
        </div>
      )}

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-12 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedProducts.length === mockProducts.length && mockProducts.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Product
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Category
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Stock
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                Price
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                Status
              </th>
              <th className="w-12 px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {mockProducts.map((product) => {
              const stockStatus = getStockStatus(product.stock);
              return (
                <tr 
                  key={product.id} 
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => window.location.href = `/products/${product.id}`}
                >
                  <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedProducts.includes(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      className="rounded border-gray-300"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                        🛍️
                      </div>
                      <div>
                        <Link href={`/products/${product.id}`} className="font-medium text-gray-900 hover:text-indigo-600">
                          {product.name}
                        </Link>
                        <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-gray-500">
                    {product.category}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium bg-${stockStatus.color}-100 text-${stockStatus.color}-700`}>
                        {stockStatus.label}
                      </span>
                      <span className="text-sm text-gray-500">{product.stock}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right font-medium text-gray-900">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                      product.status === 'ACTIVE' 
                        ? 'bg-green-100 text-green-700' 
                        : product.status === 'DRAFT'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                    <button className="text-gray-400 hover:text-gray-600">
                      ⋮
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
            Showing 1 to {mockProducts.length} of {mockProducts.length} results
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
