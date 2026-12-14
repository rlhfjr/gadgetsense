import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { toAffiliateButtonData } from '@/data/affiliates';
import { CATEGORY_BADGE_CLASS, CATEGORIES } from '@/data/categories';
import { formatDate } from '@/lib/format';
import { getAffiliateProductById } from '@/lib/products';

interface ProductVerdictCardProps {
  productId: string;
  className?: string;
}

export async function ProductVerdictCard({
  productId,
  className = '',
}: ProductVerdictCardProps) {
  const product = await getAffiliateProductById(productId);
  if (!product) return null;

  const buttonData = toAffiliateButtonData(product);

  return (
    <section
      aria-labelledby={`verdict-${product.id}`}
      className={`rounded-xl border border-[#1E293B] bg-[#111827] p-4 transition-colors hover:border-[#334155] sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[product.category]}`}
        >
          {CATEGORIES[product.category].label}
        </span>
        <span
          className={`font-mono text-[11px] font-semibold ${
            product.inStock ? 'text-[#39FF14]' : 'text-rose-400'
          }`}
        >
          {product.inStock ? 'STOK TERSEDIA' : 'STOK KOSONG'}
        </span>
      </div>

      <h3
        id={`verdict-${product.id}`}
        className="mt-2.5 text-lg font-semibold leading-snug text-white"
      >
        {product.name}
      </h3>

      <dl className="mt-3 space-y-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-sm text-slate-400">Harga acuan</dt>
          <dd className="font-mono text-xl font-bold tabular-nums text-[#FF9E00]">
            {product.priceLabel}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-sm text-slate-400">Dicek</dt>
          <dd className="font-mono text-xs tabular-nums text-slate-300">
            <time dateTime={product.lastChecked}>{formatDate(product.lastChecked)}</time>
          </dd>
        </div>
      </dl>

      {product.inBoxNotes && (
        <p className="mt-3 border-t border-[#1E293B] pt-3 text-sm text-slate-300">
          <span className="font-medium text-white">Isi boks:</span> {product.inBoxNotes}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <AffiliateButton product={buttonData} platform="shopee" />
        <AffiliateButton product={buttonData} platform="tiktok" />
      </div>
    </section>
  );
}
