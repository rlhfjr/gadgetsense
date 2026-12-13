import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { getAffiliateProduct, toAffiliateButtonData } from '@/data/affiliates';
import { SPEC_FIELDS } from '@/data/spec-fields';
import type { AffiliateProduct } from '@/types/gadget';

interface SpecComparisonTableProps {
  /** 2–4 id produk dari katalog. Id yang tidak dikenal dilewati; lebih dari 4 dipotong. */
  productIds: readonly string[];
  caption?: string;
}

interface ComparisonRow {
  key: string;
  label: string;
  values: string[];
  isSame: boolean;
}

const MIN_PRODUCTS = 2;
const MAX_PRODUCTS = 4;

function buildRows(products: AffiliateProduct[]): ComparisonRow[] {
  const rows = [
    { key: 'price', label: 'Harga acuan', values: products.map((p) => p.priceLabel) },
    ...SPEC_FIELDS.map(({ key, label }) => ({
      key,
      label,
      values: products.map((p) => p.specs[key]),
    })),
  ];

  return rows.map((row) => ({ ...row, isSame: new Set(row.values).size === 1 }));
}

// Toggle "hanya yang berbeda" memakai checkbox + CSS `:has()`, jadi komponen ini
// tetap Server Component tanpa JavaScript tambahan di browser.
const HIDE_WHEN_DIFF_ONLY = 'group-has-[input:checked]/compare:hidden';
const SHOW_WHEN_DIFF_ONLY = 'hidden group-has-[input:checked]/compare:table-row';

const STICKY_CELL =
  'sticky left-0 z-10 w-32 min-w-32 border-r border-neutral-200 bg-white px-3 py-2.5 text-left align-top sm:w-40 sm:min-w-40';
const VALUE_CELL = 'min-w-40 px-3 py-2.5 align-top tabular-nums';

export function SpecComparisonTable({ productIds, caption = 'Perbandingan spesifikasi' }: SpecComparisonTableProps) {
  const seenIds = new Set<string>();
  const products: AffiliateProduct[] = [];

  for (const id of new Set(productIds)) {
    const product = getAffiliateProduct(id);
    if (product && !seenIds.has(product.id)) {
      seenIds.add(product.id);
      products.push(product);
      if (products.length >= MAX_PRODUCTS) break;
    }
  }

  if (products.length < MIN_PRODUCTS) return null;

  const rows = buildRows(products);
  const hasDifferences = rows.some((row) => !row.isSame);

  return (
    <div className="group/compare">
      <div className="mb-3 flex justify-end">
        <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-neutral-700">
          <input type="checkbox" role="switch" className="peer sr-only" />
          <span
            aria-hidden="true"
            className="relative h-5 w-9 shrink-0 rounded-full bg-neutral-300 transition-colors peer-checked:bg-neutral-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-neutral-900 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
          />
          Hanya tampilkan yang berbeda
        </label>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-200">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className={`${STICKY_CELL} border-b font-medium text-neutral-500`}>
                Spesifikasi
              </th>
              {products.map((product) => (
                <th
                  key={product.id}
                  scope="col"
                  className="min-w-40 border-b border-neutral-200 px-3 py-2.5 text-left align-bottom font-semibold text-neutral-900"
                >
                  {product.name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className={row.isSame ? HIDE_WHEN_DIFF_ONLY : undefined}>
                <th scope="row" className={`${STICKY_CELL} border-b font-medium text-neutral-500`}>
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={products[index].id}
                    className={`${VALUE_CELL} border-b border-neutral-200 text-neutral-900 ${row.key === 'price' ? 'font-semibold' : ''}`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
            {!hasDifferences && (
              <tr className={SHOW_WHEN_DIFF_ONLY}>
                <td colSpan={products.length + 1} className="px-3 py-4 text-center text-neutral-500">
                  Semua spesifikasi yang dibandingkan sama.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr>
              <th scope="row" className={`${STICKY_CELL} font-medium text-neutral-500`}>
                Beli
              </th>
              {products.map((product) => {
                const buttonData = toAffiliateButtonData(product);
                return (
                  <td key={product.id} className={VALUE_CELL}>
                    <div className="flex flex-col gap-2">
                      <AffiliateButton product={buttonData} platform="shopee" size="compact" />
                      {product.inStock && (
                        <AffiliateButton product={buttonData} platform="tiktok" size="compact" />
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
