'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { 
  ArrowLeft, 
  RefreshCw,
  Package,
  CheckCircle,
  AlertCircle,
  Clock,
  ImageIcon,
} from 'lucide-react';
import { getOrderById, getCustomerOrders } from '@/mocks/orders';
import { MockOrder } from '@/mocks/types';

interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  items: {
    productName: string;
    variantName: string;
    quantity: number;
    reason: string;
  }[];
  createdAt: string;
  resolvedAt?: string;
  refundAmount?: number;
}

// Mock return requests
const mockReturnRequests: ReturnRequest[] = [
  {
    id: 'ret-001',
    orderId: 'ord-001',
    orderNumber: 'FTZ-20260225-001',
    status: 'COMPLETED',
    items: [
      { productName: 'Premium Cotton T-Shirt', variantName: 'Black - M', quantity: 1, reason: 'Size too small' }
    ],
    createdAt: '2026-02-21T10:00:00Z',
    resolvedAt: '2026-02-23T14:00:00Z',
    refundAmount: 799,
  }
];

const returnReasons = [
  'Defective/Damaged product',
  'Wrong item received',
  'Size too small',
  'Size too large',
  'Color different from image',
  'Product not as described',
  'Changed my mind',
  'Other',
];

const statusStyles: Record<string, { bg: string; text: string; icon: typeof CheckCircle }> = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
  APPROVED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle },
  REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: AlertCircle },
  COMPLETED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
};

export default function ReturnsPage() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get('order');
  
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>(mockReturnRequests);
  const [eligibleOrders, setEligibleOrders] = useState<MockOrder[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [otherReasons, setOtherReasons] = useState<Record<string, string>>({});
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Get orders eligible for return (DELIVERED or SHIPPED in last 7 days)
      const orders = getCustomerOrders().filter(o => 
        (o.status === 'DELIVERED' || o.status === 'SHIPPED') &&
        // In real app, check if within return window
        true
      );
      setEligibleOrders(orders);
      
      // If order param, auto-select that order
      if (orderIdParam) {
        const order = getOrderById(orderIdParam);
        if (order) {
          setSelectedOrder(order);
          setShowForm(true);
        }
      }
      
      setIsLoading(false);
    };
    
    loadData();
  }, [orderIdParam]);

  const handleSelectOrder = (order: MockOrder) => {
    setSelectedOrder(order);
    setSelectedItems(new Set());
    setReasons({});
    setOtherReasons({});
    setDescription('');
  };

  const handleToggleItem = (itemId: string) => {
    const newSet = new Set(selectedItems);
    if (newSet.has(itemId)) {
      newSet.delete(itemId);
      const newReasons = { ...reasons };
      delete newReasons[itemId];
      setReasons(newReasons);
    } else {
      newSet.add(itemId);
    }
    setSelectedItems(newSet);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || selectedItems.size === 0) return;
    
    // Validate reasons
    for (const itemId of selectedItems) {
      if (!reasons[itemId]) {
        alert('Please select a reason for each item');
        return;
      }
      if (reasons[itemId] === 'Other' && !otherReasons[itemId]) {
        alert('Please provide details for "Other" reason');
        return;
      }
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Create return request
    const newRequest: ReturnRequest = {
      id: `ret-${Date.now()}`,
      orderId: selectedOrder.id,
      orderNumber: selectedOrder.orderNumber,
      status: 'PENDING',
      items: Array.from(selectedItems).map(itemId => {
        const item = selectedOrder.items.find(i => i.id === itemId)!;
        return {
          productName: item.productName,
          variantName: item.variantName || '',
          quantity: 1,
          reason: reasons[itemId] === 'Other' ? otherReasons[itemId] : reasons[itemId],
        };
      }),
      createdAt: new Date().toISOString(),
    };
    
    setReturnRequests([newRequest, ...returnRequests]);
    setIsSubmitting(false);
    setSubmitSuccess(true);
    setShowForm(false);
    setSelectedOrder(null);
    setSelectedItems(new Set());
    setReasons({});
    setOtherReasons({});
    setDescription('');
    
    // Reset success message after 5 seconds
    setTimeout(() => setSubmitSuccess(false), 5000);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="bg-white rounded-xl shadow-sm p-6">
                  <div className="h-5 bg-gray-200 rounded w-1/3 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link
              href="/account"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Returns & Refunds</h1>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              New Return
            </button>
          )}
        </div>

        {/* Success Message */}
        {submitSuccess && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 shrink-0" />
            <div>
              <p className="font-medium text-green-800">Return request submitted!</p>
              <p className="text-sm text-green-700">We&apos;ll review your request and get back to you within 24-48 hours.</p>
            </div>
          </div>
        )}

        {/* New Return Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Request a Return</h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setSelectedOrder(null);
                  setSelectedItems(new Set());
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>

            {!selectedOrder ? (
              <>
                <p className="text-gray-600 mb-4">Select an order to return items from:</p>
                {eligibleOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-600">No orders eligible for return</p>
                    <p className="text-sm text-gray-500 mt-1">Orders can be returned within 7 days of delivery</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {eligibleOrders.map(order => (
                      <button
                        key={order.id}
                        onClick={() => handleSelectOrder(order)}
                        className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                            <p className="text-sm text-gray-500">
                              {order.items.length} items • ৳{order.total.toLocaleString()}
                            </p>
                          </div>
                          <span className="text-sm text-gray-500">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm text-gray-600">
                      Order: <span className="font-medium">#{selectedOrder.orderNumber}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="text-sm text-indigo-600 hover:underline"
                    >
                      Change order
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-3">Select items to return:</p>
                  <div className="space-y-4">
                    {selectedOrder.items.map(item => (
                      <div
                        key={item.id}
                        className={`border rounded-lg p-4 transition-colors ${
                          selectedItems.has(item.id)
                            ? 'border-indigo-300 bg-indigo-50'
                            : 'border-gray-200'
                        }`}
                      >
                        <label className="flex items-start gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedItems.has(item.id)}
                            onChange={() => handleToggleItem(item.id)}
                            className="mt-1 h-4 w-4 text-indigo-600 rounded border-gray-300"
                          />
                          <div className="flex gap-3 flex-1">
                            <div className="w-14 h-14 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                              {item.imageUrl ? (
                                <Image
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  width={56}
                                  height={56}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package className="w-6 h-6 text-gray-300" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-sm line-clamp-1">
                                {item.productName}
                              </p>
                              {item.variantName && (
                                <p className="text-xs text-gray-500">{item.variantName}</p>
                              )}
                              <p className="text-sm text-gray-600 mt-1">
                                Qty: {item.quantity} • ৳{item.unitPrice.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </label>

                        {selectedItems.has(item.id) && (
                          <div className="mt-4 ml-7 space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Reason for return *
                              </label>
                              <select
                                value={reasons[item.id] || ''}
                                onChange={(e) => setReasons({ ...reasons, [item.id]: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                required
                              >
                                <option value="">Select a reason</option>
                                {returnReasons.map(reason => (
                                  <option key={reason} value={reason}>{reason}</option>
                                ))}
                              </select>
                            </div>

                            {reasons[item.id] === 'Other' && (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                  Please specify *
                                </label>
                                <input
                                  type="text"
                                  value={otherReasons[item.id] || ''}
                                  onChange={(e) => setOtherReasons({ ...otherReasons, [item.id]: e.target.value })}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                  placeholder="Describe the issue..."
                                  required
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Additional Comments */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional comments (optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Any additional information about your return..."
                  />
                </div>

                {/* Photo Upload (placeholder) */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload photos (optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <ImageIcon className="w-10 h-10 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      Drag and drop or{' '}
                      <button type="button" className="text-indigo-600 hover:underline">
                        browse files
                      </button>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={selectedItems.size === 0 || isSubmitting}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Submit Return Request'
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Return History */}
        <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Return History</h2>
          
          {returnRequests.length === 0 ? (
            <div className="text-center py-8">
              <RefreshCw className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600">No return requests yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Your return requests will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {returnRequests.map(request => {
                const StatusIcon = statusStyles[request.status]?.icon || Clock;
                
                return (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-medium text-gray-900">
                          Return for #{request.orderNumber}
                        </p>
                        <p className="text-sm text-gray-500">
                          Requested on {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[request.status]?.bg || 'bg-gray-100'} ${statusStyles[request.status]?.text || 'text-gray-800'}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {request.status.charAt(0) + request.status.slice(1).toLowerCase()}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {request.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            {item.productName} {item.variantName && `(${item.variantName})`}
                          </span>
                          <span className="text-gray-500 text-xs">{item.reason}</span>
                        </div>
                      ))}
                    </div>
                    
                    {request.status === 'COMPLETED' && request.refundAmount && (
                      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-sm text-gray-600">Refund Amount</span>
                        <span className="font-medium text-green-600">
                          ৳{request.refundAmount.toLocaleString()}
                        </span>
                      </div>
                    )}
                    
                    {request.status === 'PENDING' && (
                      <p className="mt-3 text-xs text-gray-500">
                        We&apos;ll review your request within 24-48 hours
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Return Policy Link */}
        <div className="mt-6 text-center">
          <Link href="/pages/return-policy" className="text-sm text-indigo-600 hover:underline">
            View our full return policy
          </Link>
        </div>
      </div>
    </div>
  );
}
