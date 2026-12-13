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
        <label htmlFor="email" className="block text-sm font-medium text-neutral-800">
          Email Admin
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="admin@gadgetsense.id"
          className="mt-1.5 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-neutral-800">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending || !isConfigured}
        className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
      >
        <Lock className="size-4" aria-hidden="true" />
        {isPending ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
      </button>
    </form>
  );
}
