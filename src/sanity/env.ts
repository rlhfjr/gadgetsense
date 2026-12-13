const DEFAULT_SANITY_DATASET = 'production';
const DEFAULT_SANITY_API_VERSION = '2025-01-01';

export function getSanityProjectId(): string {
  return process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? '';
}

export function getSanityDataset(): string {
  return process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || DEFAULT_SANITY_DATASET;
}

export function getSanityApiVersion(): string {
  const raw = process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() ?? '';
  const normalized = raw.replace(/^[vV]/, '');
  if (normalized === '1' || /^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return normalized;
  }
  return DEFAULT_SANITY_API_VERSION;
}

export const sanityProjectId = getSanityProjectId();
export const sanityDataset = getSanityDataset();
export const sanityApiVersion = getSanityApiVersion();

export function isSanityConfigured(): boolean {
  const projectId = getSanityProjectId();
  const dataset = getSanityDataset();
  return /^[a-z0-9-]+$/i.test(projectId) && /^[a-z0-9_-]+$/i.test(dataset);
}
