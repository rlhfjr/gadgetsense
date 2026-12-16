import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { toAffiliateButtonData } from '@/data/affiliates';
import { getAffiliateProductById } from '@/lib/products';

interface StickyMobileBarProps {
  productId: string;
}

/**
 * Bar beli cepat di bawah layar HP. Halaman yang memakainya perlu memberi ruang
 * bawah (mis. `pb-24 md:pb-0`) agar konten terakhir tidak tertutup.
 */
export async function StickyMobileBar({ productId }: StickyMobileBarProps) {
  const product = await getAffiliateProductById(productId);
  if (!product) return null;

  const buttonData = toAffiliateButtonData(product);

  return (
    <aside
      aria-label={`Beli ${product.name}`}
      className="bar-rise fixed inset-x-0 bottom-0 z-40 border-t border-[#1E293B] bg-[#0D1321]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-[-0.01em] text-white">
            {product.name}
          </p>
          <p className="font-mono text-xs font-semibold tabular-nums text-[#FF9E00]">
            {product.priceLabel}
          </p>
        </div>
        {product.inStock ? (
          <div className="flex shrink-0 gap-2">
            <AffiliateButton product={buttonData} platform="shopee" size="compact" />
            <AffiliateButton product={buttonData} platform="tiktok" size="compact" />
          </div>
        ) : (
          <span className="inline-flex min-h-10 shrink-0 items-center rounded-lg border border-[#1E293B] bg-[#111827] px-3 text-sm font-semibold text-slate-400">
            Stok Kosong
          </span>
        )}
      </div>
    </aside>
  );
}
