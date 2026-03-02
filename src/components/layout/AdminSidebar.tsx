'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface NavItem {
  title: string;
  href: string;
  icon: string;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  { title: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
  { 
    title: 'Orders', 
    href: '/admin/orders', 
    icon: '📦',
    children: [
      { title: 'All Orders', href: '/admin/orders', icon: '📋' },
      { title: 'Pending', href: '/admin/orders?status=PENDING', icon: '⏳' },
      { title: 'Processing', href: '/admin/orders?status=PROCESSING', icon: '⚙️' },
      { title: 'Shipped', href: '/admin/orders?status=SHIPPED', icon: '🚚' },
      { title: 'RTO', href: '/admin/orders?status=RTO', icon: '↩️' },
    ]
  },
  { 
    title: 'Products', 
    href: '/admin/products', 
    icon: '🛍️',
    children: [
      { title: 'All Products', href: '/admin/products', icon: '📦' },
      { title: 'Add Product', href: '/admin/products/new', icon: '➕' },
      { title: 'Categories', href: '/admin/categories', icon: '📁' },
      { title: 'Collections', href: '/admin/collections', icon: '🗂️' },
    ]
  },
  { 
    title: 'Inventory', 
    href: '/admin/inventory', 
    icon: '📊',
    children: [
      { title: 'Stock Overview', href: '/admin/inventory', icon: '📈' },
      { title: 'Stock Ledger', href: '/admin/inventory/ledger', icon: '📒' },
      { title: 'Adjustments', href: '/admin/inventory/adjustments', icon: '🔧' },
    ]
  },
  { 
    title: 'Procurement', 
    href: '/admin/procurement', 
    icon: '📥',
    children: [
      { title: 'Suppliers', href: '/admin/procurement/suppliers', icon: '🏭' },
      { title: 'Purchase Orders', href: '/admin/procurement/purchase-orders', icon: '📋' },
    ]
  },
  { title: 'Customers', href: '/admin/customers', icon: '👥' },
  { 
    title: 'Payments', 
    href: '/admin/payments', 
    icon: '💳',
    children: [
      { title: 'Review Queue', href: '/admin/payments/queue', icon: '⏳' },
      { title: 'Refunds', href: '/admin/payments/refunds', icon: '↩️' },
    ]
  },
  { 
    title: 'Fraud', 
    href: '/admin/fraud', 
    icon: '🛡️',
    children: [
      { title: 'Risk Queue', href: '/admin/fraud/queue', icon: '⚠️' },
      { title: 'Blacklist', href: '/admin/fraud/blacklist', icon: '🚫' },
      { title: 'Rules', href: '/admin/fraud/rules', icon: '📜' },
    ]
  },
  { 
    title: 'Courier', 
    href: '/admin/courier', 
    icon: '🚚',
    children: [
      { title: 'Consignments', href: '/admin/courier/consignments', icon: '📦' },
      { title: 'Labels', href: '/admin/courier/labels', icon: '🏷️' },
      { title: 'Tracking', href: '/admin/courier/tracking', icon: '📍' },
      { title: 'RTO Cases', href: '/admin/courier/rto', icon: '↩️' },
    ]
  },
  { 
    title: 'Finance', 
    href: '/admin/finance', 
    icon: '💰',
    children: [
      { title: 'Income', href: '/admin/finance/income', icon: '💵' },
      { title: 'Expenses', href: '/admin/finance/expenses', icon: '💸' },
      { title: 'Reconciliation', href: '/admin/finance/reconciliation', icon: '📊' },
      { title: 'Reports', href: '/admin/finance/reports', icon: '📈' },
    ]
  },
  { 
    title: 'Marketing', 
    href: '/admin/marketing', 
    icon: '📣',
    children: [
      { title: 'Coupons', href: '/admin/marketing/coupons', icon: '🎟️' },
      { title: 'Flash Sales', href: '/admin/marketing/flash-sales', icon: '⚡' },
      { title: 'Loyalty', href: '/admin/marketing/loyalty', icon: '🏆' },
      { title: 'Referrals', href: '/admin/marketing/referrals', icon: '🤝' },
      { title: 'Abandoned Carts', href: '/admin/marketing/abandoned-carts', icon: '🛒' },
    ]
  },
  { 
    title: 'Customization', 
    href: '/admin/customization', 
    icon: '🎨',
    children: [
      { title: 'Banners', href: '/admin/customization/banners', icon: '🖼️' },
      { title: 'Menus', href: '/admin/customization/menus', icon: '📋' },
      { title: 'Pages', href: '/admin/customization/pages', icon: '📄' },
      { title: 'Blog', href: '/admin/customization/blog', icon: '✍️' },
    ]
  },
  { 
    title: 'Support', 
    href: '/admin/support', 
    icon: '🎧',
    children: [
      { title: 'Tickets', href: '/admin/support/tickets', icon: '🎫' },
    ]
  },
  { 
    title: 'Messaging', 
    href: '/admin/messaging', 
    icon: '💬',
    children: [
      { title: 'Threads', href: '/admin/messaging/threads', icon: '📨' },
      { title: 'Templates', href: '/admin/messaging/templates', icon: '📝' },
    ]
  },
  { 
    title: 'POS', 
    href: '/admin/pos', 
    icon: '🏪',
    children: [
      { title: 'New Sale', href: '/admin/pos/sales', icon: '💵' },
      { title: 'Sessions', href: '/admin/pos/sessions', icon: '📅' },
    ]
  },
  { 
    title: 'Reports', 
    href: '/admin/reports', 
    icon: '📈',
    children: [
      { title: 'Sales', href: '/admin/reports/sales', icon: '💰' },
      { title: 'Inventory', href: '/admin/reports/inventory', icon: '📦' },
      { title: 'Courier', href: '/admin/reports/courier', icon: '🚚' },
      { title: 'Fraud', href: '/admin/reports/fraud', icon: '🛡️' },
      { title: 'Customers', href: '/admin/reports/customers', icon: '👥' },
    ]
  },
  { 
    title: 'Settings', 
    href: '/admin/settings', 
    icon: '⚙️',
    children: [
      { title: 'General', href: '/admin/settings/general', icon: '🔧' },
      { title: 'Shipping', href: '/admin/settings/shipping', icon: '🚚' },
      { title: 'Payments', href: '/admin/settings/payments', icon: '💳' },
      { title: 'Roles', href: '/admin/settings/roles', icon: '👤' },
      { title: 'Users', href: '/admin/settings/users', icon: '👥' },
      { title: 'Audit Logs', href: '/admin/settings/audit-logs', icon: '📜' },
    ]
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    if (href === '/admin/dashboard') return pathname === '/admin/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-gray-900 text-white overflow-y-auto">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center border-b border-gray-800">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-indigo-400">Fitzy</span>
          <span className="text-sm text-gray-400">Admin</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {navigation.map((item) => (
          <div key={item.title}>
            {item.children ? (
              <>
                <button
                  onClick={() => toggleExpand(item.title)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors',
                    isActive(item.href)
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span>{item.icon}</span>
                    <span>{item.title}</span>
                  </div>
                  <span className="text-xs">
                    {expandedItems.includes(item.title) ? '▼' : '▶'}
                  </span>
                </button>
                {expandedItems.includes(item.title) && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors',
                          pathname === child.href
                            ? 'bg-gray-800 text-indigo-400'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        )}
                      >
                        <span className="text-xs">{child.icon}</span>
                        <span>{child.title}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive(item.href)
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                )}
              >
                <span>{item.icon}</span>
                <span>{item.title}</span>
              </Link>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
}
