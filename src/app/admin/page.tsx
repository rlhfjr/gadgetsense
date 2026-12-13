import { Suspense } from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { getAdminArticles } from '@/lib/cms';
import { getAdminAffiliateProducts } from '@/lib/products';
import { isSupabaseAdminConfigured } from '@/lib/supabase';
import { AdminDashboard } from './AdminDashboard';

export const metadata: Metadata = {
  title: { absolute: 'Dashboard Admin | GadgetSense' },
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const [articlesRes, productsRes] = await Promise.all([
    getAdminArticles(),
    getAdminAffiliateProducts(),
  ]);

  return (
    <AdminDashboard
      adminEmail={admin.email}
      articles={articlesRes.articles}
      products={productsRes.products}
      serviceConfigured={isSupabaseAdminConfigured()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-4 py-12 text-sm text-neutral-500">
          Memuat Dashboard Admin...
        </main>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
