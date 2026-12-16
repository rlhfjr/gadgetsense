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
    <div className="min-h-screen bg-[#F7F7F5] text-[#111110]">
      <header className="border-b border-[#111110]/10 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <span className="text-base font-bold tracking-[-0.02em] text-[#111110]">
              GadgetSense Admin
            </span>
            <span className="max-w-full truncate rounded-full border border-[#111110]/12 bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-xs text-[#52504A]">
              {adminEmail}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#111110]/15 bg-white px-3.5 text-sm font-medium text-[#3F3D39] transition-colors hover:border-[#111110] hover:text-[#111110]"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              Lihat Situs
            </Link>
            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#111110]/15 bg-white px-3.5 text-sm font-medium text-[#3F3D39] transition-colors hover:border-[#111110] hover:text-[#111110]"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {!serviceConfigured && (
          <div
            role="alert"
            className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <strong>Mode Baca Saja:</strong> Variabel <code>SUPABASE_SERVICE_ROLE_KEY</code> belum
            diisi di server. Menampilkan data contoh lokal; perubahan baru bisa disimpan setelah{' '}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> dikonfigurasi.
          </div>
        )}

        {feedback && (
          <div
            role="status"
            className={`rounded-2xl border p-4 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <nav aria-label="Menu Dashboard" className="flex gap-2 border-b border-[#111110]/10">
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setActiveTab('articles');
            }}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold tabular-nums transition-colors ${
              activeTab === 'articles'
                ? 'border-[#111110] text-[#111110]'
                : 'border-transparent text-[#66645E] hover:text-[#111110]'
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
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold tabular-nums transition-colors ${
              activeTab === 'products'
                ? 'border-[#111110] text-[#111110]'
                : 'border-transparent text-[#66645E] hover:text-[#111110]'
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
