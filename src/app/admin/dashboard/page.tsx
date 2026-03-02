import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from '@/lib/constants';

// Mock data - replace with actual API calls
const dashboardData = {
  kpis: {
    todaySales: 125000,
    todayOrders: 45,
    monthSales: 3250000,
    monthOrders: 1250,
    pendingOrders: 23,
    confirmedOrders: 12,
    shippedOrders: 156,
    deliveredOrders: 890,
    rtoOrders: 45,
    codDue: 450000,
    codCollected: 2800000,
    netProfit: 520000,
    lowStockProducts: 15,
    highRiskOrders: 3,
  },
  recentOrders: [
    { id: '1', orderNumber: 'ORD-ABC123', customer: 'আহমেদ হাসান', total: 2500, status: 'PENDING', createdAt: new Date() },
    { id: '2', orderNumber: 'ORD-DEF456', customer: 'ফাতিমা খান', total: 4200, status: 'CONFIRMED', createdAt: new Date() },
    { id: '3', orderNumber: 'ORD-GHI789', customer: 'রহিম উদ্দিন', total: 1800, status: 'SHIPPED', createdAt: new Date() },
    { id: '4', orderNumber: 'ORD-JKL012', customer: 'নাজমা বেগম', total: 3500, status: 'DELIVERED', createdAt: new Date() },
    { id: '5', orderNumber: 'ORD-MNO345', customer: 'করিম সাহেব', total: 6200, status: 'PENDING', createdAt: new Date() },
  ],
  lowStockProducts: [
    { id: '1', name: 'Premium T-Shirt Black - M', sku: 'TS-BLK-M', stock: 3, threshold: 10 },
    { id: '2', name: 'Denim Jeans Blue - 32', sku: 'DJ-BLU-32', stock: 5, threshold: 15 },
    { id: '3', name: 'Cotton Polo White - L', sku: 'CP-WHT-L', stock: 2, threshold: 10 },
  ],
  paymentsPending: 8,
  ticketsOpen: 5,
};

function KPICard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend,
  color = 'indigo' 
}: { 
  title: string; 
  value: string | number; 
  subtitle?: string;
  icon: string;
  trend?: { value: number; isUp: boolean };
  color?: string;
}) {
  return (
    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          )}
          {trend && (
            <p className={`mt-1 text-sm ${trend.isUp ? 'text-green-600' : 'text-red-600'}`}>
              {trend.isUp ? '↑' : '↓'} {trend.value}% vs last period
            </p>
          )}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg bg-${color}-100 text-2xl`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function OrderStatusCard({ status, count, color }: { status: string; count: number; color: string }) {
  return (
    <Link 
      href={`/orders?status=${status}`}
      className="flex items-center justify-between rounded-lg bg-white p-4 border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-3">
        <div className={`h-3 w-3 rounded-full bg-${color}-500`} />
        <span className="text-sm font-medium text-gray-700">{ORDER_STATUS_LABELS[status]}</span>
      </div>
      <span className="text-lg font-bold text-gray-900">{count}</span>
    </Link>
  );
}

export default function DashboardPage() {
  const { kpis, recentOrders, lowStockProducts, paymentsPending, ticketsOpen } = dashboardData;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here&apos;s what&apos;s happening with your store.</p>
        </div>
        <div className="flex gap-2">
          <button className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Export Report
          </button>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            + New Order
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Today's Sales"
          value={formatCurrency(kpis.todaySales)}
          subtitle={`${kpis.todayOrders} orders`}
          icon="💰"
          trend={{ value: 12, isUp: true }}
          color="green"
        />
        <KPICard
          title="This Month"
          value={formatCurrency(kpis.monthSales)}
          subtitle={`${kpis.monthOrders} orders`}
          icon="📈"
          trend={{ value: 8, isUp: true }}
          color="blue"
        />
        <KPICard
          title="COD Due"
          value={formatCurrency(kpis.codDue)}
          subtitle="From courier"
          icon="💳"
          color="yellow"
        />
        <KPICard
          title="Net Profit"
          value={formatCurrency(kpis.netProfit)}
          subtitle="This month"
          icon="📊"
          trend={{ value: 5, isUp: true }}
          color="purple"
        />
      </div>

      {/* Order Status Overview */}
      <div className="rounded-xl bg-gray-50 p-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Order Status Overview</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <OrderStatusCard status="PENDING" count={kpis.pendingOrders} color="yellow" />
          <OrderStatusCard status="CONFIRMED" count={kpis.confirmedOrders} color="blue" />
          <OrderStatusCard status="SHIPPED" count={kpis.shippedOrders} color="cyan" />
          <OrderStatusCard status="DELIVERED" count={kpis.deliveredOrders} color="green" />
          <OrderStatusCard status="RTO" count={kpis.rtoOrders} color="red" />
        </div>
      </div>

      {/* Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* High Risk Orders */}
        {kpis.highRiskOrders > 0 && (
          <Link
            href="/fraud/queue"
            className="flex items-center gap-4 rounded-xl bg-red-50 border border-red-200 p-4 hover:bg-red-100 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-2xl">
              ⚠️
            </div>
            <div>
              <p className="font-semibold text-red-800">{kpis.highRiskOrders} High Risk Orders</p>
              <p className="text-sm text-red-600">Requires manual review</p>
            </div>
          </Link>
        )}

        {/* Payments Pending */}
        {paymentsPending > 0 && (
          <Link
            href="/payments/queue"
            className="flex items-center gap-4 rounded-xl bg-yellow-50 border border-yellow-200 p-4 hover:bg-yellow-100 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 text-2xl">
              💳
            </div>
            <div>
              <p className="font-semibold text-yellow-800">{paymentsPending} Payments Pending</p>
              <p className="text-sm text-yellow-600">Awaiting verification</p>
            </div>
          </Link>
        )}

        {/* Open Tickets */}
        {ticketsOpen > 0 && (
          <Link
            href="/support/tickets"
            className="flex items-center gap-4 rounded-xl bg-blue-50 border border-blue-200 p-4 hover:bg-blue-100 transition-colors"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-2xl">
              🎫
            </div>
            <div>
              <p className="font-semibold text-blue-800">{ticketsOpen} Open Tickets</p>
              <p className="text-sm text-blue-600">Customer support needed</p>
            </div>
          </Link>
        )}
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/orders" className="text-sm text-indigo-600 hover:text-indigo-700">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 transition-colors"
              >
                <div>
                  <p className="font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{order.customer}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{formatCurrency(order.total)}</p>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium bg-${ORDER_STATUS_COLORS[order.status]}-100 text-${ORDER_STATUS_COLORS[order.status]}-700`}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Low Stock Alert</h2>
            <Link href="/inventory" className="text-sm text-indigo-600 hover:text-indigo-700">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {lowStockProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
              >
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-red-600">{product.stock}</p>
                  <p className="text-xs text-gray-500">Min: {product.threshold}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
