import { cookies } from 'next/headers';
import { createSupabaseReadClient, isSupabaseConfigured } from '@/lib/supabase';

export const ADMIN_SESSION_COOKIE = 'gs_admin_token';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 jam

export interface AdminUser {
  id: string;
  email: string;
}

export function getAdminEmailWhitelist(): string[] {
  const raw = process.env.ADMIN_EMAIL?.trim() ?? '';
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const whitelist = getAdminEmailWhitelist();
  if (whitelist.length === 0) return true;
  return whitelist.includes(email.trim().toLowerCase());
}

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value?.trim();
  if (!token) {
    return null;
  }

  const client = createSupabaseReadClient();
  if (!client) {
    return null;
  }

  try {
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user?.email) {
      return null;
    }

    if (!isAllowedAdminEmail(data.user.email)) {
      return null;
    }

    return {
      id: data.user.id,
      email: data.user.email,
    };
  } catch {
    return null;
  }
}

export async function setAdminSessionCookie(accessToken: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
}
