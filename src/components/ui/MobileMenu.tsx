'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useStore, useWishlist, useCart } from '@/hooks/useStore';
import { mockCategories } from '@/mocks/products';
import { cn } from '@/lib/utils';

const mainCategories = mockCategories.filter(c => c.parentId === null);

const menuLinks = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/products', label: 'All Products', icon: '🛍️' },
  { href: '/products?flashSale=true', label: 'Flash Sale', icon: '⚡' },
  { href: '/products?featured=true', label: 'New Arrivals', icon: '✨' },
];

const accountLinks = [
  { href: '/account', label: 'My Account', icon: '👤' },
  { href: '/account/orders', label: 'My Orders', icon: '📦' },
  { href: '/wishlist', label: 'Wishlist', icon: '❤️' },
  { href: '/tracking', label: 'Track Order', icon: '🚚' },
];

const supportLinks = [
  { href: '/pages/about', label: 'About Us' },
  { href: '/pages/contact', label: 'Contact Us' },
  { href: '/pages/shipping', label: 'Shipping Info' },
  { href: '/pages/returns', label: 'Returns' },
];

export function MobileMenu() {
  const { state, toggleMobileMenu } = useStore();
  const { getWishlistCount } = useWishlist();
  const { getCartCount } = useCart();

  // Prevent body scroll when open
  useEffect(() => {
    if (state.isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [state.isMobileMenuOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') toggleMobileMenu(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [toggleMobileMenu]);

  if (!state.isMobileMenuOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-60 transition-opacity"
        onClick={() => toggleMobileMenu(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed left-0 top-0 h-full w-full max-w-xs bg-white z-70 shadow-2xl',
          'transform transition-transform duration-300 ease-out',
          'flex flex-col',
          state.isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-4">
          <Link
            href="/"
            onClick={() => toggleMobileMenu(false)}
            className="flex items-center"
          >
            <Image
              src="/images/logo_favicon.png"
              alt="Fitzy"
              width={40}
              height={40}
              className="w-10 h-10"
            />
          </Link>
          <button
            onClick={() => toggleMobileMenu(false)}
            className="p-2 hover:bg-gray-100 rounded-full text-2xl"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Main Links */}
          <nav className="p-4 border-b">
            <ul className="space-y-1">
              {menuLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => toggleMobileMenu(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <span className="text-xl">{link.icon}</span>
                    <span className="font-medium">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Categories */}
          <div className="p-4 border-b">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Categories
            </h3>
            <ul className="space-y-1">
              {mainCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/categories/${category.slug}`}
                    onClick={() => toggleMobileMenu(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <span className="text-lg">{category.icon}</span>
                    <span>{category.name}</span>
                    <span className="ml-auto text-xs text-gray-400">
                      {category.productCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account Links */}
          <div className="p-4 border-b">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              My Account
            </h3>
            <ul className="space-y-1">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => toggleMobileMenu(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <span className="text-lg">{link.icon}</span>
                    <span>{link.label}</span>
                    {link.href === '/wishlist' && getWishlistCount() > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {getWishlistCount()}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div className="p-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Help & Support
            </h3>
            <ul className="space-y-1">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => toggleMobileMenu(false)}
                    className="block rounded-lg px-3 py-2 text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>📞 +880 1700-000000</span>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <a href="#" className="text-gray-400 hover:text-blue-600 text-xl">📘</a>
            <a href="#" className="text-gray-400 hover:text-pink-600 text-xl">📸</a>
            <a href="#" className="text-gray-400 hover:text-blue-400 text-xl">🐦</a>
            <a href="#" className="text-gray-400 hover:text-red-600 text-xl">📺</a>
          </div>
        </div>
      </div>
    </>
  );
}
