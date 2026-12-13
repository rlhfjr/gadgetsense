import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { isSupabaseConfigured } from '@/lib/supabase';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = {
  title: { absolute: 'Login Admin | GadgetSense' },
  robots: { index: false, follow: false },
};

async function LoginGate() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect('/admin');
  }

  return <LoginForm isConfigured={isSupabaseConfigured()} />;
}

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-lg border border-neutral-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          GadgetSense Editorial
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">Login Admin</h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Masuk menggunakan akun Supabase Auth untuk mengelola artikel dan katalog produk affiliate.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-500">
              Memeriksa sesi...
            </div>
          }
        >
          <LoginGate />
        </Suspense>

        <div className="mt-6 border-t border-neutral-200 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-neutral-600 hover:text-neutral-900">
            &larr; Kembali ke Beranda GadgetSense
          </Link>
        </div>
      </div>
    </main>
  );
}
