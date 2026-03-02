'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getPageBySlug } from '@/mocks/content';
import type { MockPage } from '@/mocks/types';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function CMSPage({ params }: PageProps) {
  const [page, setPage] = useState<MockPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [slug, setSlug] = useState<string>('');

  useEffect(() => {
    const load = async () => {
      const resolvedParams = await params;
      setSlug(resolvedParams.slug);
      
      // Simulate async load
      await new Promise(resolve => setTimeout(resolve, 300));
      const data = getPageBySlug(resolvedParams.slug);
      setPage(data || null);
      setLoading(false);
    };
    load();
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gray-200 rounded w-64 mx-auto" />
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-4 bg-gray-200 rounded w-4/6" />
            </div>
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
              <div className="h-4 bg-gray-200 rounded w-4/6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <span className="text-6xl mb-4 block">📄</span>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Page Not Found</h1>
            <p className="text-gray-500 mb-6">
              The page &quot;{slug}&quot; doesn&apos;t exist or has been removed.
            </p>
            <Link 
              href="/" 
              className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <ol className="flex items-center gap-2 text-gray-500">
            <li>
              <Link href="/" className="hover:text-indigo-600">Home</Link>
            </li>
            <li>/</li>
            <li className="text-gray-900 font-medium">{page.title}</li>
          </ol>
        </nav>

        {/* Page Content */}
        <article className="bg-white rounded-xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 text-center">
            {page.title}
          </h1>
          
          {/* HTML Content */}
          <div 
            className="prose prose-sm sm:prose prose-indigo max-w-none
              prose-headings:text-gray-900 prose-headings:font-semibold
              prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-4 prose-h2:border-b prose-h2:pb-2
              prose-h3:text-lg prose-h3:mt-6 prose-h3:mb-3
              prose-p:text-gray-600 prose-p:leading-relaxed
              prose-ul:my-4 prose-li:text-gray-600
              prose-strong:text-gray-900
              prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
        </article>

        {/* Related Links */}
        <div className="mt-8 bg-white rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-4">Need Help?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link href="/pages/shipping" className="text-center p-4 rounded-lg border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 transition-colors">
              <span className="text-2xl block mb-2">🚚</span>
              <span className="text-sm font-medium">Shipping</span>
            </Link>
            <Link href="/pages/returns" className="text-center p-4 rounded-lg border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 transition-colors">
              <span className="text-2xl block mb-2">↩️</span>
              <span className="text-sm font-medium">Returns</span>
            </Link>
            <Link href="/pages/privacy" className="text-center p-4 rounded-lg border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 transition-colors">
              <span className="text-2xl block mb-2">🔒</span>
              <span className="text-sm font-medium">Privacy</span>
            </Link>
            <Link href="/pages/contact" className="text-center p-4 rounded-lg border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 transition-colors">
              <span className="text-2xl block mb-2">📞</span>
              <span className="text-sm font-medium">Contact</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
