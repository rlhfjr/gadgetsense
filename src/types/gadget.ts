export type GadgetCategory = 'hp' | 'tablet' | 'laptop';

export type AffiliatePlatform = 'shopee' | 'tiktok';

export interface GadgetSpecs {
  display: string;
  processor: string;
  ramStorage: string;
  batteryCharging: string;
  /** Kamera untuk HP/tablet, port I/O untuk laptop. */
  cameraOrPort: string;
  weight: string;
}

export type AffiliateLinks = Record<AffiliatePlatform, string>;

export interface AffiliateProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: GadgetCategory;
  specs: GadgetSpecs;
  /** Harga acuan dalam Rupiah, untuk sorting dan perbandingan. */
  priceRef: number;
  /** Harga yang ditampilkan ke pembaca, mis. "Rp4.299.000". */
  priceLabel: string;
  /** Tanggal terakhir harga/stok dicek, format ISO `YYYY-MM-DD`. */
  lastChecked: string;
  inStock: boolean;
  /** Catatan isi boks penjualan; kosongkan jika belum diverifikasi. */
  inBoxNotes?: string;
  links: AffiliateLinks;
}

/** Data minimum yang dikirim ke tombol affiliate (Client Component). */
export type AffiliateButtonData = Pick<
  AffiliateProduct,
  'id' | 'name' | 'category' | 'priceRef' | 'inStock' | 'links'
>;
