export const SITE_NAME = 'GadgetSense';

const DEFAULT_SITE_URL = 'https://gadgetsense.id';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }

  const hasHttpScheme = /^https?:\/\//i.test(raw);
  if (!hasHttpScheme && /^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    return DEFAULT_SITE_URL;
  }

  const candidate = hasHttpScheme ? raw : `https://${raw}`;

  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname) {
      return DEFAULT_SITE_URL;
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return DEFAULT_SITE_URL;
  }
}
