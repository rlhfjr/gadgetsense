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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-neutral-900">{product.name}</p>
          <p className="text-xs tabular-nums text-neutral-500">{product.priceLabel}</p>
        </div>
        {product.inStock ? (
          <div className="flex shrink-0 gap-2">
            <AffiliateButton product={buttonData} platform="shopee" size="compact" />
            <AffiliateButton product={buttonData} platform="tiktok" size="compact" />
          </div>
        ) : (
          <span className="inline-flex min-h-10 shrink-0 items-center rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-semibold text-neutral-500">
            Stok Kosong
          </span>
        )}
      </div>
    </aside>
  );
}
