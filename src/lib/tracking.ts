import type { AffiliatePlatform, GadgetCategory } from '@/types/gadget';

type GtagFn = (command: 'event', eventName: string, params: Record<string, unknown>) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

export interface AffiliateClickPayload {
  productId: string;
  productName: string;
  category: GadgetCategory;
  platform: AffiliatePlatform;
  priceRef: number;
}

const TRACK_ENDPOINT = '/api/track-click';

/**
 * Mencatat klik tombol affiliate ke Google Analytics (jika ada) dan ke endpoint internal.
 * Aman dipanggil kapan saja: tidak pernah melempar error dan tidak menghambat navigasi.
 */
export function trackAffiliateClick(payload: AffiliateClickPayload): void {
  if (typeof window === 'undefined') return;

  try {
    window.gtag?.('event', 'affiliate_click', {
      product_id: payload.productId,
      product_name: payload.productName,
      category: payload.category,
      platform: payload.platform,
      value: payload.priceRef,
      currency: 'IDR',
    });
  } catch {
    // Kegagalan analytics tidak boleh mengganggu pembaca.
  }

  try {
    if (typeof navigator.sendBeacon !== 'function') return;

    const body = new Blob(
      [JSON.stringify({ ...payload, path: window.location.pathname, ts: Date.now() })],
      { type: 'application/json' },
    );
    navigator.sendBeacon(TRACK_ENDPOINT, body);
  } catch {
    // Beacon bersifat best-effort.
  }
}
