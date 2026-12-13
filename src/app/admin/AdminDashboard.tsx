'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { logoutAdminAction } from '@/app/admin/actions';
import { ArticleManager } from '@/app/admin/_components/ArticleManager';
import { ProductManager } from '@/app/admin/_components/ProductManager';
import type { AdminArticle } from '@/lib/cms';
import type { AdminAffiliateProduct } from '@/lib/products';

interface AdminDashboardProps {
  adminEmail: string;
  articles: AdminArticle[];
  products: AdminAffiliateProduct[];
  serviceConfigured: boolean;
}

type AdminTab = 'articles' | 'products';

export function AdminDashboard({
  adminEmail,
  articles,
  products,
  serviceConfigured,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('articles');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="text-base font-bold tracking-tight text-neutral-900">
              GadgetSense Admin
            </span>
            <span className="rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs text-neutral-600">
              {adminEmail}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 hover:border-neutral-400 hover:text-neutral-900"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Lihat Situs
            </Link>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 hover:border-neutral-400 hover:text-neutral-900"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        {!serviceConfigured && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <strong>Mode Baca Saja:</strong> Variabel <code>SUPABASE_SERVICE_ROLE_KEY</code> belum
            diisi di server. Menampilkan data contoh lokal; perubahan baru bisa disimpan setelah{' '}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> dikonfigurasi.
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`rounded-lg border p-3.5 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <nav aria-label="Menu Dashboard" className="flex gap-2 border-b border-neutral-200">
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setActiveTab('articles');
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'articles'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Artikel ({articles.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setActiveTab('products');
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'products'
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Produk Affiliate ({products.length})
          </button>
        </nav>

        {activeTab === 'articles' ? (
          <ArticleManager
            articles={articles}
            products={products}
            canMutate={serviceConfigured}
            onFeedback={setFeedback}
          />
        ) : (
          <ProductManager
            products={products}
            canMutate={serviceConfigured}
            onFeedback={setFeedback}
          />
        )}
      </main>
    </div>
  );
}
