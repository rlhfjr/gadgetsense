'use client';

import { useActionState } from 'react';
import { Lock } from 'lucide-react';
import { loginAdminAction, type AuthActionState } from '@/app/admin/actions';

const INITIAL_STATE: AuthActionState = { error: null };

export function LoginForm({ isConfigured }: { isConfigured: boolean }) {
  const [state, formAction, isPending] = useActionState(loginAdminAction, INITIAL_STATE);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {!isConfigured && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
          Environment variables Supabase (<code>NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>) belum dikonfigurasi.
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[#111110]">
          Email Admin
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@gadgetsense.id"
          className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 bg-white px-3.5 py-2.5 text-sm text-[#111110] placeholder:text-[#89867E] focus:border-[#111110] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-[#111110]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 bg-white px-3.5 py-2.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending || !isConfigured}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111110] px-5 text-sm font-semibold text-[#F7F7F5] transition-colors hover:bg-[#353530] disabled:cursor-not-allowed disabled:bg-[#EAE9E4] disabled:text-[#5C5A54]"
      >
        <Lock className="size-4" aria-hidden="true" />
        {isPending ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
      </button>
    </form>
  );
}
