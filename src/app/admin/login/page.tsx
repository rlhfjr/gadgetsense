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
      <div className="rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#77746C]">
          GadgetSense Editorial
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#111110]">Login Admin</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
          Masuk menggunakan akun Supabase Auth untuk mengelola artikel dan katalog produk affiliate.
        </p>

        <Suspense
          fallback={
            <div className="mt-6 rounded-xl border border-[#111110]/10 bg-[#F7F7F5] p-4 text-sm text-[#66645E]">
              Memeriksa sesi...
            </div>
          }
        >
          <LoginGate />
        </Suspense>

        <div className="mt-6 border-t border-[#111110]/10 pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-[#52504A] hover:text-[#111110]">
            &larr; Kembali ke Beranda GadgetSense
          </Link>
        </div>
      </div>
    </main>
  );
}
