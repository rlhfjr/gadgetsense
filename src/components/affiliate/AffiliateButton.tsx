'use client';

import { ExternalLink } from 'lucide-react';
import { trackAffiliateClick } from '@/lib/tracking';
import type { AffiliateButtonData, AffiliatePlatform } from '@/types/gadget';

type ButtonSize = 'default' | 'compact';

interface AffiliateButtonProps {
  product: AffiliateButtonData;
  platform: AffiliatePlatform;
  /** `compact` untuk ruang sempit seperti sticky bar: label pendek, tanpa ikon. */
  size?: ButtonSize;
  className?: string;
}

const PLATFORM_LABEL: Record<AffiliatePlatform, string> = {
  shopee: 'Shopee',
  tiktok: 'TikTok Shop',
};

const PLATFORM_STYLE: Record<AffiliatePlatform, string> = {
  shopee: 'bg-[#ee4d2d] text-white hover:bg-[#d73211] focus-visible:outline-[#ee4d2d]',
  tiktok:
    'border border-slate-700 bg-[#0A0E17] text-white hover:border-[#00F0FF] hover:text-[#00F0FF] focus-visible:outline-[#00F0FF]',
};

const SIZE_STYLE: Record<ButtonSize, string> = {
  default: 'min-h-11 px-4 text-sm',
  compact: 'min-h-10 px-3 text-sm',
};

const BASE_STYLE = 'inline-flex items-center justify-center gap-1.5 rounded-md font-semibold whitespace-nowrap transition-colors';
const DISABLED_STYLE = 'cursor-not-allowed border border-[#1E293B] bg-[#0D1321] text-slate-500';

function getValidHttpUrl(rawUrl: string | undefined): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AffiliateButton({
  product,
  platform,
  size = 'default',
  className = '',
}: AffiliateButtonProps) {
  const label = PLATFORM_LABEL[platform];
  const sizeStyle = SIZE_STYLE[size];

  if (!product.inStock) {
    return (
      <button
        type="button"
        disabled
        aria-label={`${product.name} stok kosong di ${label}`}
        className={`${BASE_STYLE} ${sizeStyle} ${DISABLED_STYLE} ${className}`}
      >
        Stok Kosong
      </button>
    );
  }

  const validHref = getValidHttpUrl(product.links?.[platform]);

  if (!validHref) {
    return (
      <button
        type="button"
        disabled
        aria-label={`Tautan ${product.name} di ${label} belum tersedia`}
        className={`${BASE_STYLE} ${sizeStyle} ${DISABLED_STYLE} ${className}`}
      >
        Tautan Belum Tersedia
      </button>
    );
  }

  return (
    <a
      href={validHref}
      target="_blank"
      rel="nofollow sponsored noopener"
      aria-label={`Cek ${product.name} di ${label} (tab baru)`}
      onClick={() =>
        trackAffiliateClick({
          productId: product.id,
          productName: product.name,
          category: product.category,
          platform,
          priceRef: product.priceRef,
        })
      }
      className={`${BASE_STYLE} ${sizeStyle} transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${PLATFORM_STYLE[platform]} ${className}`}
    >
      {size === 'compact' ? label : `Cek di ${label}`}
      {size === 'default' && <ExternalLink aria-hidden="true" className="size-4" />}
    </a>
  );
}
