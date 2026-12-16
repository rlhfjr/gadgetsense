import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { toAffiliateButtonData } from '@/data/affiliates';
import { CATEGORY_BADGE_CLASS, CATEGORIES } from '@/data/categories';
import { formatDate } from '@/lib/format';
import { getAffiliateProductById } from '@/lib/products';

interface ProductVerdictCardProps {
  productId: string;
  className?: string;
  surface?: 'light' | 'dark';
}

export async function ProductVerdictCard({
  productId,
  className = '',
  surface = 'light',
}: ProductVerdictCardProps) {
  const product = await getAffiliateProductById(productId);
  if (!product) return null;

  const buttonData = toAffiliateButtonData(product);
  const isDark = surface === 'dark';

  return (
    <section aria-labelledby={`verdict-${product.id}`} className={`h-full ${className}`}>
      <SpotlightCard
        variant={surface}
        className={`card-lift flex h-full flex-col justify-between rounded-3xl border p-5 sm:p-6 ${
          isDark
            ? 'border-[#F7F7F5]/14 bg-[#1B1B19] hover:border-[#F7F7F5]/28'
            : 'border-[#111110]/10 bg-white hover:border-[#111110]/25'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                isDark
                  ? 'border-[#F7F7F5]/18 bg-[#F7F7F5]/10 text-[#F7F7F5]'
                  : CATEGORY_BADGE_CLASS[product.category]
              }`}
            >
              {CATEGORIES[product.category].label}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold ${
                product.inStock
                  ? isDark
                    ? 'text-[#F7F7F5]'
                    : 'text-[#111110]'
                  : isDark
                    ? 'text-[#F7F7F5]/65'
                    : 'text-[#5C5A54]'
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${
                  product.inStock
                    ? isDark
                      ? 'bg-[#F7F7F5]'
                      : 'bg-[#111110]'
                    : isDark
                      ? 'bg-[#F7F7F5]/55'
                      : 'bg-[#5C5A54]'
                }`}
                aria-hidden="true"
              />
              {product.inStock ? 'STOK TERSEDIA' : 'STOK KOSONG'}
            </span>
          </div>

          <h3
            id={`verdict-${product.id}`}
            className={`mt-3.5 text-lg font-bold leading-snug tracking-[-0.02em] ${
              isDark ? 'text-[#F7F7F5]' : 'text-[#111110]'
            }`}
          >
            {product.name}
          </h3>

          <dl className="mt-4 space-y-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <dt className={`text-sm ${isDark ? 'text-[#F7F7F5]/65' : 'text-[#5C5A54]'}`}>
                Harga acuan
              </dt>
              <dd
                className={`font-mono text-xl font-bold tabular-nums ${
                  isDark ? 'text-[#F7F7F5]' : 'text-[#111110]'
                }`}
              >
                {product.priceLabel}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className={`text-sm ${isDark ? 'text-[#F7F7F5]/65' : 'text-[#5C5A54]'}`}>
                Dicek
              </dt>
              <dd
                className={`font-mono text-xs tabular-nums ${
                  isDark ? 'text-[#F7F7F5]/75' : 'text-[#52504A]'
                }`}
              >
                <time dateTime={product.lastChecked}>{formatDate(product.lastChecked)}</time>
              </dd>
            </div>
          </dl>

          {product.inBoxNotes && (
            <p
              className={`mt-4 border-t pt-3.5 text-sm leading-relaxed ${
                isDark
                  ? 'border-[#F7F7F5]/12 text-[#F7F7F5]/75'
                  : 'border-[#111110]/10 text-[#52504A]'
              }`}
            >
              <span className={`font-semibold ${isDark ? 'text-[#F7F7F5]' : 'text-[#111110]'}`}>
                Isi boks:
              </span>{' '}
              {product.inBoxNotes}
            </p>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <AffiliateButton product={buttonData} platform="shopee" />
          <AffiliateButton product={buttonData} platform="tiktok" />
        </div>
      </SpotlightCard>
    </section>
  );
}
