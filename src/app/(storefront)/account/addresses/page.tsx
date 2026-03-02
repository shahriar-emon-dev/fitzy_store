'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useNotifications } from '@/hooks/useStore';
import { mockAddresses } from '@/mocks/orders';
import type { MockAddress } from '@/mocks/types';

export default function AccountAddressesPage() {
  const { showNotification } = useNotifications();
  const [addresses, setAddresses] = useState<MockAddress[]>(mockAddresses);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  const [formData, setFormData] = useState<Partial<MockAddress>>({
    label: '',
    name: '',
    phone: '',
    address: '',
    area: '',
    city: 'Dhaka',
    zone: 'INSIDE_DHAKA',
    postalCode: '',
  });

  const resetForm = () => {
    setFormData({
      label: '',
      name: '',
      phone: '',
      address: '',
      area: '',
      city: 'Dhaka',
      zone: 'INSIDE_DHAKA',
      postalCode: '',
    });
    setEditingId(null);
    setShowAddForm(false);
  };

  const handleEdit = (address: MockAddress) => {
    setFormData(address);
    setEditingId(address.id);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this address?')) {
      setAddresses(prev => prev.filter(a => a.id !== id));
      showNotification('Address deleted', 'success');
    }
  };

  const handleSetDefault = (id: string) => {
    setAddresses(prev => prev.map(a => ({
      ...a,
      isDefault: a.id === id,
    })));
    showNotification('Default address updated', 'success');
  };

  const handleSave = () => {
    if (!formData.name || !formData.phone || !formData.address || !formData.area) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    if (editingId) {
      // Update existing
      setAddresses(prev => prev.map(a => 
        a.id === editingId ? { ...a, ...formData } as MockAddress : a
      ));
      showNotification('Address updated', 'success');
    } else {
      // Add new
      const newAddress: MockAddress = {
        id: `addr-${Date.now()}`,
        label: formData.label || 'Address',
        name: formData.name!,
        phone: formData.phone!,
        address: formData.address!,
        area: formData.area!,
        city: formData.city || 'Dhaka',
        zone: formData.zone || 'INSIDE_DHAKA',
        postalCode: formData.postalCode || '',
        isDefault: addresses.length === 0,
      };
      setAddresses(prev => [...prev, newAddress]);
      showNotification('Address added', 'success');
    }
    resetForm();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/account" className="text-gray-500 hover:text-gray-700">
              ← Back
            </Link>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Addresses</h1>
          </div>
          {!showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              + Add New
            </button>
          )}
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">
              {editingId ? 'Edit Address' : 'Add New Address'}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                  <input
                    type="text"
                    value={formData.label || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Home, Office, etc."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Recipient name"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="01XXXXXXXXX"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Address *</label>
                <textarea
                  value={formData.address || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={2}
                  placeholder="House/Road/Block details"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Area *</label>
                  <input
                    type="text"
                    value={formData.area || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, area: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Mirpur, Dhanmondi"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={formData.city || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Dhaka"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Zone</label>
                  <select
                    value={formData.zone || 'INSIDE_DHAKA'}
                    onChange={(e) => setFormData(prev => ({ ...prev, zone: e.target.value as 'INSIDE_DHAKA' | 'OUTSIDE_DHAKA' }))}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="INSIDE_DHAKA">Inside Dhaka</option>
                    <option value="OUTSIDE_DHAKA">Outside Dhaka</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={handleSave}
                  className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                >
                  {editingId ? 'Update Address' : 'Add Address'}
                </button>
                <button
                  onClick={resetForm}
                  className="flex-1 sm:flex-none border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Address List */}
        {addresses.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm">
            <span className="text-5xl block mb-4">📍</span>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">No addresses saved</h2>
            <p className="text-gray-500 mb-6">Add an address to make checkout faster</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Add Address
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div 
                key={address.id}
                className={`bg-white rounded-xl p-4 sm:p-6 shadow-sm border-2 transition-colors ${
                  address.isDefault ? 'border-indigo-500' : 'border-transparent'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900">{address.label}</span>
                      {address.isDefault && (
                        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{address.name}</p>
                    <p className="text-sm text-gray-500">{address.phone}</p>
                    <p className="text-sm text-gray-500 mt-2">{address.address}</p>
                    <p className="text-sm text-gray-500">{address.area}, {address.city}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {address.zone === 'INSIDE_DHAKA' ? 'Inside Dhaka' : 'Outside Dhaka'}
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address.id)}
                        className="text-sm text-indigo-600 hover:underline"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(address)}
                      className="text-sm text-gray-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(address.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
