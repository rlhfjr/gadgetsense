import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const PLACEHOLDER_PATTERN = /your[-_]?(project|supabase|anon|service)|example|xxxx|changeme/i;

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '';
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? '';
}

function isValidSupabaseUrl(raw: string): boolean {
  if (!raw || PLACEHOLDER_PATTERN.test(raw)) {
    return false;
  }
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isValidKey(raw: string): boolean {
  return raw.length >= 20 && !/\s/.test(raw) && !PLACEHOLDER_PATTERN.test(raw);
}

export function isSupabaseConfigured(): boolean {
  return isValidSupabaseUrl(getSupabaseUrl()) && isValidKey(getSupabaseAnonKey());
}

export function isSupabaseAdminConfigured(): boolean {
  return isValidSupabaseUrl(getSupabaseUrl()) && isValidKey(getSupabaseServiceRoleKey());
}

function buildStatelessClient(key: string): SupabaseClient {
  return createClient(getSupabaseUrl(), key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      // Diteruskan secara lazy agar fetch yang dipatch Next.js (dan mock pada tes) selalu dipakai.
      fetch: (input, init) => fetch(input, init),
    },
  });
}

/**
 * Membuat client Supabase untuk pembacaan publik (anon key, tanpa sesi).
 * Mengembalikan `null` jika environment variables belum diisi dengan benar.
 */
export function createSupabaseReadClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return buildStatelessClient(getSupabaseAnonKey());
}

/**
 * Membuat client Supabase khusus server admin (service_role key).
 * Hanya boleh dipanggil setelah sesi admin terverifikasi.
 */
export function createSupabaseServiceClient(): SupabaseClient | null {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }
  return buildStatelessClient(getSupabaseServiceRoleKey());
}

export type SupabaseQueryResult<T> = { ok: true; data: T } | { ok: false };

/**
 * Menjalankan query Supabase secara aman: `{ ok: false }` saat belum dikonfigurasi,
 * terjadi error jaringan, atau PostgREST mengembalikan error.
 */
export async function runSupabaseQuery<T>(
  query: (
    client: SupabaseClient,
  ) => PromiseLike<{ data: T | null; error: { message: string } | null }>,
): Promise<SupabaseQueryResult<T | null>> {
  const client = createSupabaseReadClient();
  if (!client) {
    return { ok: false };
  }

  try {
    const { data, error } = await query(client);
    if (error) {
      console.warn(`Query Supabase gagal: ${error.message}`);
      return { ok: false };
    }
    return { ok: true, data: data ?? null };
  } catch (error) {
    console.warn('Query Supabase gagal, menggunakan data contoh lokal.', error);
    return { ok: false };
  }
}
