import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { toAffiliateButtonData } from '@/data/affiliates';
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
      className={`rounded-lg border border-neutral-200 bg-white p-4 sm:p-5 ${className}`}
    >
      <h3 id={`verdict-${product.id}`} className="text-lg font-semibold leading-snug text-neutral-900">
        {product.name}
      </h3>

      <dl className="mt-3 space-y-1">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-sm text-neutral-500">Harga acuan</dt>
          <dd className="text-xl font-bold tabular-nums text-neutral-900">{product.priceLabel}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-sm text-neutral-500">Dicek</dt>
          <dd className="text-sm tabular-nums text-neutral-700">
            <time dateTime={product.lastChecked}>{formatDate(product.lastChecked)}</time>
          </dd>
        </div>
      </dl>

      {product.inBoxNotes && (
        <p className="mt-3 border-t border-neutral-200 pt-3 text-sm text-neutral-700">
          <span className="font-medium text-neutral-900">Isi boks:</span> {product.inBoxNotes}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        <AffiliateButton product={buttonData} platform="shopee" />
        <AffiliateButton product={buttonData} platform="tiktok" />
      </div>
    </section>
  );
}
