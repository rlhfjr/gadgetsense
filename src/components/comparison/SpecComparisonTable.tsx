import { AffiliateButton } from '@/components/affiliate/AffiliateButton';
import { toAffiliateButtonData } from '@/data/affiliates';
import { SPEC_FIELDS } from '@/data/spec-fields';
import { getAffiliateProductsByIds } from '@/lib/products';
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

const STICKY_CELL_BASE =
  'sticky left-0 z-10 w-32 min-w-32 border-r border-[#111110]/10 px-3.5 py-3 text-left align-top transition-colors sm:w-44 sm:min-w-44';
const VALUE_CELL = 'min-w-44 px-4 py-3 align-top tabular-nums';

export async function SpecComparisonTable({
  productIds,
  caption = 'Perbandingan spesifikasi',
}: SpecComparisonTableProps) {
  const products = (await getAffiliateProductsByIds(productIds)).slice(0, MAX_PRODUCTS);

  if (products.length < MIN_PRODUCTS) return null;

  const rows = buildRows(products);
  const hasDifferences = rows.some((row) => !row.isSame);

  return (
    <div className="group/compare">
      <div className="mb-3.5 flex justify-end">
        <label className="inline-flex cursor-pointer select-none items-center gap-2.5 rounded-full border border-[#111110]/12 bg-white px-3.5 py-1.5 font-mono text-xs text-[#3F3D39] transition-colors hover:border-[#111110]/30 hover:text-[#111110]">
          <input type="checkbox" role="switch" className="peer sr-only" />
          <span
            aria-hidden="true"
            className="relative h-5 w-9 shrink-0 rounded-full bg-[#EAE9E4] transition-colors duration-300 peer-checked:bg-[#111110] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#111110] after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform after:duration-300 peer-checked:after:translate-x-4"
          />
          Hanya tampilkan yang berbeda
        </label>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[#111110]/10 bg-white">
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="bg-[#F1F0EC]">
              <th
                scope="col"
                className={`${STICKY_CELL_BASE} border-b border-[#111110]/10 bg-[#F1F0EC] font-mono text-xs uppercase tracking-wider text-[#5C5A54]`}
              >
                Spesifikasi
              </th>
              {products.map((product) => (
                <th
                  key={product.id}
                  scope="col"
                  className="min-w-44 border-b border-[#111110]/10 px-4 py-3 text-left align-bottom font-semibold tracking-[-0.01em] text-[#111110]"
                >
                  {product.name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className={`group/row transition-colors hover:bg-[#F7F7F5] ${
                  row.isSame ? HIDE_WHEN_DIFF_ONLY : ''
                }`}
              >
                <th
                  scope="row"
                  className={`${STICKY_CELL_BASE} border-b border-[#111110]/8 bg-white font-medium text-[#5C5A54] group-hover/row:bg-[#F7F7F5]`}
                >
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={products[index].id}
                    className={`${VALUE_CELL} border-b border-[#111110]/8 ${
                      row.key === 'price'
                        ? 'font-mono font-bold text-[#111110]'
                        : 'text-[#3F3D39]'
                    }`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
            {!hasDifferences && (
              <tr className={SHOW_WHEN_DIFF_ONLY}>
                <td colSpan={products.length + 1} className="px-4 py-5 text-center text-[#5C5A54]">
                  Semua spesifikasi yang dibandingkan sama.
                </td>
              </tr>
            )}
          </tbody>

          <tfoot>
            <tr>
              <th
                scope="row"
                className={`${STICKY_CELL_BASE} bg-white font-medium text-[#5C5A54]`}
              >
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
