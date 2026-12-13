import { isSanityConfigured, sanityApiVersion, sanityDataset, sanityProjectId } from './env';

interface SanityQueryResponse<T> {
  result?: T;
}

export async function fetchSanityQuery<T>(
  query: string,
  params?: Record<string, string>,
): Promise<T | null> {
  if (!isSanityConfigured()) {
    return null;
  }

  try {
    const url = new URL(
      `https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}`,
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
      return null;
    }

    const payload = (await response.json()) as SanityQueryResponse<T>;
    return payload.result ?? null;
  } catch (error) {
    console.warn('Sanity query gagal, menggunakan data contoh lokal.', error);
    return null;
  }
}
