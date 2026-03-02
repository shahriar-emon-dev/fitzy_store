'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Truck, 
  ClipboardList,
  Phone,
  MapPin,
  CheckCircle,
  Clock,
  XCircle,
  Package,
  Copy,
} from 'lucide-react';
import { getOrderById } from '@/mocks/orders';
import { MockOrder } from '@/mocks/types';

const statusColors: Record<string, { bg: string; text: string; icon: typeof CheckCircle }> = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
  CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle },
  PROCESSING: { bg: 'bg-purple-100', text: 'text-purple-800', icon: Package },
  SHIPPED: { bg: 'bg-indigo-100', text: 'text-indigo-800', icon: Truck },
  DELIVERED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
  RETURNED: { bg: 'bg-gray-100', text: 'text-gray-800', icon: XCircle },
};

const paymentStatusColors: Record<string, { bg: string; text: string }> = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  PAID: { bg: 'bg-green-100', text: 'text-green-800' },
  FAILED: { bg: 'bg-red-100', text: 'text-red-800' },
  REFUNDED: { bg: 'bg-gray-100', text: 'text-gray-800' },
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<MockOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      setIsLoading(true);
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      const foundOrder = getOrderById(params.id as string);
      setOrder(foundOrder || null);
      setIsLoading(false);
    };

    fetchOrder();
  }, [params.id]);

  const copyTrackingNumber = () => {
    if (order?.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="flex gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center py-16">
            <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Order Not Found</h2>
            <p className="text-gray-600 mb-6">
              The order you&apos;re looking for doesn&apos;t exist or has been removed.
            </p>
            <Link
              href="/account/orders"
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const StatusIcon = statusColors[order.status]?.icon || Clock;

  return (
    <div className="min-h-screen bg-gray-50 py-6 md:py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Order #{order.orderNumber}
            </h1>
            <p className="text-sm text-gray-500">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-full ${statusColors[order.status]?.bg || 'bg-gray-100'}`}>
                  <StatusIcon className={`w-6 h-6 ${statusColors[order.status]?.text || 'text-gray-600'}`} />
                </div>
                <div>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]?.bg || 'bg-gray-100'} ${statusColors[order.status]?.text || 'text-gray-800'}`}>
                    {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">
                    Payment: <span className={`font-medium ${paymentStatusColors[order.paymentStatus]?.text || 'text-gray-800'}`}>
                      {order.paymentStatus}
                    </span> via {order.paymentMethod}
                  </p>
                </div>
              </div>
              
              {order.trackingNumber && (
                <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
                  <Truck className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-xs text-gray-500">{order.courierName || 'Courier'}</p>
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-mono">{order.trackingNumber}</code>
                      <button
                        onClick={copyTrackingNumber}
                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                        title="Copy tracking number"
                      >
                        {copied ? (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {order.estimatedDelivery && order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  Estimated delivery: <span className="font-medium text-gray-900">{formatDate(order.estimatedDelivery)}</span>
                </p>
              </div>
            )}
          </div>

          {/* Timeline */}
          {order.timeline && order.timeline.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Timeline</h2>
              <div className="relative">
                {order.timeline.map((event, index) => (
                  <div key={event.id} className="flex gap-4 pb-6 last:pb-0">
                    <div className="relative">
                      <div className={`w-3 h-3 rounded-full ${index === order.timeline!.length - 1 ? 'bg-indigo-600' : 'bg-gray-300'}`}></div>
                      {index < order.timeline!.length - 1 && (
                        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-0.5 h-full bg-gray-200"></div>
                      )}
                    </div>
                    <div className="flex-1 -mt-0.5">
                      <p className="font-medium text-gray-900">{event.status}</p>
                      <p className="text-sm text-gray-500">{event.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDateTime(event.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Order Items ({order.items.length})
            </h2>
            <div className="space-y-4">
              {order.items.map(item => (
                <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-8 h-8 text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link 
                      href={`/products/${item.productId}`}
                      className="font-medium text-gray-900 hover:text-indigo-600 line-clamp-1"
                    >
                      {item.productName}
                    </Link>
                    {item.variantName && (
                      <p className="text-sm text-gray-500">{item.variantName}</p>
                    )}
                    <p className="text-sm text-gray-400">SKU: {item.sku}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                      <span className="font-medium text-gray-900">৳{item.total.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-900">৳{order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="text-gray-900">৳{order.shippingCost.toLocaleString()}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-green-600">-৳{order.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-indigo-600">৳{order.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">{order.shippingAddress.name}</p>
                <p className="text-sm text-gray-600 mt-1">{order.shippingAddress.address}</p>
                <p className="text-sm text-gray-600">
                  {order.shippingAddress.area}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
                </p>
                <p className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                  <Phone className="w-4 h-4" />
                  {order.shippingAddress.phone}
                </p>
              </div>
            </div>
          </div>

          {/* Order Note */}
          {order.note && (
            <div className="bg-white rounded-xl shadow-sm p-4 md:p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Order Note</h2>
              <p className="text-gray-600">{order.note}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            {order.trackingNumber && (
              <Link
                href={`/tracking/${order.id}`}
                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                <Truck className="w-5 h-5" />
                Track Order
              </Link>
            )}
            {(order.status === 'DELIVERED' || order.status === 'SHIPPED') && (
              <Link
                href={`/account/returns?order=${order.id}`}
                className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                <ClipboardList className="w-5 h-5" />
                Request Return
              </Link>
            )}
            <button
              onClick={() => window.print()}
              className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              <ClipboardList className="w-5 h-5" />
              Print Invoice
            </button>
          </div>

          {/* Need Help */}
          <div className="bg-gray-50 rounded-xl p-4 md:p-6 text-center">
            <p className="text-gray-600">
              Need help with this order?{' '}
              <Link href="/support" className="text-indigo-600 font-medium hover:underline">
                Contact Support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
