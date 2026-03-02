import Link from 'next/link';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main footer */}
      <div className="container mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About */}
          <div className="col-span-2 sm:col-span-1">
            <div className="flex items-center mb-4">
              <Image
                src="/images/logo_favicon.png"
                alt="Fitzy"
                width={48}
                height={48}
                className="w-12 h-12"
              />
            </div>
            <p className="text-gray-400 text-sm mb-4 max-w-xs">
              Your one-stop shop for quality products. We deliver across Bangladesh with care and speed.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 transition-colors text-lg" aria-label="Facebook">📘</a>
              <a href="#" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-pink-600 transition-colors text-lg" aria-label="Instagram">📸</a>
              <a href="#" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-400 transition-colors text-lg" aria-label="Twitter">🐦</a>
              <a href="#" className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center hover:bg-red-600 transition-colors text-lg" aria-label="YouTube">📺</a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/products" className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link href="/categories" className="hover:text-white transition-colors">Categories</Link></li>
              <li><Link href="/products?flashSale=true" className="hover:text-white transition-colors">Flash Sale</Link></li>
              <li><Link href="/products?featured=true" className="hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link href="/tracking" className="hover:text-white transition-colors">Track Order</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Customer Service</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/pages/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/pages/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/pages/shipping" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link href="/pages/returns" className="hover:text-white transition-colors">Return Policy</Link></li>
              <li><Link href="/pages/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/pages/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-span-2 sm:col-span-1">
            <h4 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">Contact Us</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <span className="shrink-0">📍</span>
                <span>123 Main Street, Dhaka 1205, Bangladesh</span>
              </li>
              <li className="flex items-center gap-2">
                <span>📞</span>
                <a href="tel:+8801700000000" className="hover:text-white transition-colors">+880 1700-000000</a>
              </li>
              <li className="flex items-center gap-2">
                <span>✉️</span>
                <a href="mailto:support@fitzy.com" className="hover:text-white transition-colors">support@fitzy.com</a>
              </li>
              <li className="flex items-center gap-2">
                <span>⏰</span>
                <span>Sat - Thu: 10AM - 8PM</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Payment methods */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-4 py-4 sm:py-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-gray-400">
              We accept:
            </p>
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap justify-center">
              <div className="rounded bg-pink-500 px-3 py-1 text-xs font-bold">bKash</div>
              <div className="rounded bg-orange-500 px-3 py-1 text-xs font-bold">Nagad</div>
              <div className="rounded bg-purple-500 px-3 py-1 text-xs font-bold">Rocket</div>
              <div className="rounded bg-gray-600 px-3 py-1 text-xs font-bold">COD</div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-800 py-4">
        <div className="container mx-auto px-4 text-center text-xs sm:text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Fitzy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
