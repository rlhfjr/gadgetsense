import {
  getSanityApiVersion,
  getSanityDataset,
  getSanityProjectId,
  isSanityConfigured,
} from './env';

interface SanityQueryResponse<T> {
  result?: T;
}

export type SanityQueryResult<T> =
  | { ok: true; data: T | null }
  | { ok: false };

export async function fetchSanityResult<T>(
  query: string,
  params?: Record<string, string>,
): Promise<SanityQueryResult<T>> {
  if (!isSanityConfigured()) {
    return { ok: false };
  }

  const projectId = getSanityProjectId();
  const dataset = getSanityDataset();
  const apiVersion = getSanityApiVersion();

  try {
    const url = new URL(
      `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}`,
    );
    url.searchParams.set('query', query);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(`$${key}`, JSON.stringify(value));
      }
    }

    const response = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      console.warn(`Sanity query gagal dengan status ${response.status}`);
      return { ok: false };
    }

    const payload = (await response.json()) as SanityQueryResponse<T> | null;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      console.warn('Sanity query mengembalikan payload JSON tidak valid.');
      return { ok: false };
    }

    return { ok: true, data: payload.result ?? null };
  } catch (error) {
    console.warn('Sanity query gagal, menggunakan data contoh lokal.', error);
    return { ok: false };
  }
}

export async function fetchSanityQuery<T>(
  query: string,
  params?: Record<string, string>,
): Promise<T | null> {
  const res = await fetchSanityResult<T>(query, params);
  return res.ok ? res.data : null;
}
