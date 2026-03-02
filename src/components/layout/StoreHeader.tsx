'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useStore, useCart, useWishlist } from '@/hooks/useStore';
import { formatCurrency } from '@/lib/utils';
import { mockCategories } from '@/mocks/products';

const mainCategories = mockCategories.filter(c => c.parentId === null).slice(0, 6);

export function StoreHeader() {
  const { toggleMobileMenu, toggleSearch, toggleCart } = useStore();
  const { getCartTotal, getCartCount } = useCart();
  const { getWishlistCount } = useWishlist();

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* Top Bar - Hidden on mobile */}
      <div className="bg-gray-900 text-white text-xs sm:text-sm py-1.5 sm:py-2 hidden sm:block">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <p className="truncate">
            🚚 Free delivery on orders over ৳2000 | Inside Dhaka: ৳60, Outside: ৳120
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <Link href="/tracking" className="hover:text-indigo-400 transition-colors hidden md:inline">
              Track Order
            </Link>
            <Link href="/account" className="hover:text-indigo-400 transition-colors">
              My Account
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => toggleMobileMenu(true)}
            className="lg:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/images/logo_favicon.png"
              alt="Fitzy"
              width={48}
              height={48}
              className="w-10 h-10 sm:w-12 sm:h-12"
              priority
            />
          </Link>

          {/* Search Bar - Desktop */}
          <div className="flex-1 max-w-xl hidden md:block mx-4">
            <button
              onClick={() => toggleSearch(true)}
              className="w-full flex items-center gap-3 rounded-full border border-gray-300 bg-gray-50 px-5 py-2.5 text-sm text-gray-500 hover:border-gray-400 hover:bg-white transition-colors text-left"
            >
              <span className="text-lg">🔍</span>
              <span>Search for products...</span>
              <span className="ml-auto text-xs text-gray-400 hidden lg:inline">Ctrl+K</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile Search */}
            <button
              onClick={() => toggleSearch(true)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
              aria-label="Search"
            >
              <span className="text-xl">🔍</span>
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative p-2 hover:bg-gray-100 rounded-lg hidden sm:flex items-center justify-center"
              aria-label="Wishlist"
            >
              <span className="text-xl sm:text-2xl">❤️</span>
              {getWishlistCount() > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-red-500 text-[10px] sm:text-xs text-white font-medium">
                  {getWishlistCount()}
                </span>
              )}
            </Link>

            {/* Account - Desktop */}
            <Link
              href="/account"
              className="p-2 hover:bg-gray-100 rounded-lg hidden lg:flex items-center justify-center"
              aria-label="Account"
            >
              <span className="text-xl sm:text-2xl">👤</span>
            </Link>

            {/* Cart Button */}
            <button
              onClick={() => toggleCart(true)}
              className="relative flex items-center gap-1 sm:gap-2 rounded-full bg-indigo-600 px-3 sm:px-4 py-2 text-white hover:bg-indigo-700 transition-colors"
              aria-label="Shopping cart"
            >
              <span className="text-lg sm:text-xl">🛒</span>
              <span className="font-medium text-sm sm:text-base hidden min-[400px]:inline">
                {formatCurrency(getCartTotal())}
              </span>
              {getCartCount() > 0 && (
                <span className="flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-white text-[10px] sm:text-xs text-indigo-600 font-semibold">
                  {getCartCount()}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation - Desktop */}
      <nav className="border-t border-gray-100 bg-gray-50 hidden lg:block">
        <div className="container mx-auto px-4">
          <ul className="flex items-center gap-6 xl:gap-8 py-3 text-sm font-medium overflow-x-auto">
            <li>
              <Link href="/" className="text-indigo-600 whitespace-nowrap">
                Home
              </Link>
            </li>
            <li>
              <Link href="/products" className="text-gray-700 hover:text-indigo-600 transition-colors whitespace-nowrap">
                All Products
              </Link>
            </li>
            {mainCategories.slice(0, 4).map((category) => (
              <li key={category.id}>
                <Link
                  href={`/categories/${category.slug}`}
                  className="text-gray-700 hover:text-indigo-600 transition-colors whitespace-nowrap"
                >
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/products?flashSale=true"
                className="text-red-600 font-semibold flex items-center gap-1 whitespace-nowrap"
              >
                ⚡ Flash Sale
              </Link>
            </li>
            <li>
              <Link
                href="/products?featured=true"
                className="text-gray-700 hover:text-indigo-600 transition-colors whitespace-nowrap"
              >
                New Arrivals
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Search Bar - Below header on mobile */}
      <div className="border-t border-gray-100 px-4 py-2 sm:hidden">
        <button
          onClick={() => toggleSearch(true)}
          className="w-full flex items-center gap-3 rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-500"
        >
          <span>🔍</span>
          <span>Search products...</span>
        </button>
      </div>
    </header>
  );
}
