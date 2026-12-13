export type PriceRangeId = 'all' | 'under-3m' | '3m-5m' | '5m-10m' | 'over-10m';

interface PriceRange {
  id: PriceRangeId;
  label: string;
  /** Batas bawah inklusif (Rupiah). */
  min: number;
  /** Batas atas eksklusif (Rupiah). */
  max: number;
}

export const PRICE_RANGES: readonly PriceRange[] = [
  { id: 'all', label: 'Semua harga', min: 0, max: Infinity },
  { id: 'under-3m', label: '< Rp3 juta', min: 0, max: 3_000_000 },
  { id: '3m-5m', label: 'Rp3–5 juta', min: 3_000_000, max: 5_000_000 },
  { id: '5m-10m', label: 'Rp5–10 juta', min: 5_000_000, max: 10_000_000 },
  { id: 'over-10m', label: '> Rp10 juta', min: 10_000_000, max: Infinity },
];

export const PRICE_RANGE_PARAM = 'harga';

/** Ubah nilai query string menjadi id rentang yang valid; nilai lain jatuh ke `all`. */
export function parsePriceRange(value: string | string[] | undefined): PriceRangeId {
  const candidate = Array.isArray(value) ? value[0] : value;
  return PRICE_RANGES.find((range) => range.id === candidate)?.id ?? 'all';
}

export function isInPriceRange(price: number, rangeId: PriceRangeId): boolean {
  const range = PRICE_RANGES.find((r) => r.id === rangeId);
  return range ? price >= range.min && price < range.max : true;
}
