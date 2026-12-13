export const SITE_NAME = 'GadgetSense';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://gadgetsense.id';
  return raw.replace(/\/+$/, '');
}
