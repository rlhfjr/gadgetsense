import type { AffiliateButtonData, AffiliateProduct, GadgetCategory } from '@/types/gadget';

/** Katalog terpusat, dikunci dengan `id` produk agar bisa diakses via `AFFILIATE_PRODUCTS[productId]`. */
export const AFFILIATE_PRODUCTS: Readonly<Record<string, AffiliateProduct>> = {
  'hp-samsung-galaxy-a56': {
    id: 'hp-samsung-galaxy-a56',
    slug: 'samsung-galaxy-a56-5g',
    name: 'Samsung Galaxy A56 5G',
    brand: 'Samsung',
    category: 'hp',
    specs: {
      display: '6,7" Super AMOLED, 120Hz, FHD+',
      processor: 'Exynos 1580',
      ramStorage: '8GB / 256GB',
      batteryCharging: '5.000 mAh, 45W',
      cameraOrPort: '50MP utama + 12MP ultrawide + 5MP makro',
      weight: '198 g',
    },
    priceRef: 5_999_000,
    priceLabel: 'Rp5.999.000',
    lastChecked: '2026-12-10',
    inStock: true,
    inBoxNotes: 'Kabel USB-C ke USB-C dan ejector SIM. Tanpa kepala charger.',
    links: {
      shopee: 'https://shopee.co.id/',
      tiktok: 'https://www.tiktok.com/shop',
    },
  },
  'hp-redmi-note-14': {
    id: 'hp-redmi-note-14',
    slug: 'redmi-note-14',
    name: 'Redmi Note 14',
    brand: 'Xiaomi',
    category: 'hp',
    specs: {
      display: '6,67" AMOLED, 120Hz, FHD+',
      processor: 'MediaTek Helio G99-Ultra',
      ramStorage: '8GB / 256GB',
      batteryCharging: '5.500 mAh, 33W',
      cameraOrPort: '108MP utama + 2MP makro + 2MP depth',
      weight: '196 g',
    },
    priceRef: 2_799_000,
    priceLabel: 'Rp2.799.000',
    lastChecked: '2026-12-10',
    inStock: true,
    inBoxNotes: 'Charger 33W, kabel USB-C, dan case bening.',
    links: {
      shopee: 'https://shopee.co.id/',
      tiktok: 'https://www.tiktok.com/shop',
    },
  },
  'tablet-samsung-tab-a9-plus': {
    id: 'tablet-samsung-tab-a9-plus',
    slug: 'samsung-galaxy-tab-a9-plus',
    name: 'Samsung Galaxy Tab A9+',
    brand: 'Samsung',
    category: 'tablet',
    specs: {
      display: '11" TFT LCD, 90Hz, WUXGA',
      processor: 'Snapdragon 695',
      ramStorage: '8GB / 128GB',
      batteryCharging: '7.040 mAh, 15W',
      cameraOrPort: '8MP belakang + 5MP depan',
      weight: '480 g',
    },
    priceRef: 3_499_000,
    priceLabel: 'Rp3.499.000',
    lastChecked: '2026-12-09',
    inStock: true,
    links: {
      shopee: 'https://shopee.co.id/',
      tiktok: 'https://www.tiktok.com/shop',
    },
  },
  'tablet-xiaomi-pad-7': {
    id: 'tablet-xiaomi-pad-7',
    slug: 'xiaomi-pad-7',
    name: 'Xiaomi Pad 7',
    brand: 'Xiaomi',
    category: 'tablet',
    specs: {
      display: '11,2" IPS LCD, 144Hz, 3.2K',
      processor: 'Snapdragon 7+ Gen 3',
      ramStorage: '8GB / 256GB',
      batteryCharging: '8.850 mAh, 45W',
      cameraOrPort: '13MP belakang + 8MP depan',
      weight: '500 g',
    },
    priceRef: 5_499_000,
    priceLabel: 'Rp5.499.000',
    lastChecked: '2026-12-09',
    inStock: false,
    inBoxNotes: 'Kabel USB-C. Charger 45W, stylus, dan keyboard dijual terpisah.',
    links: {
      shopee: 'https://shopee.co.id/',
      tiktok: 'https://www.tiktok.com/shop',
    },
  },
  'laptop-asus-vivobook-14': {
    id: 'laptop-asus-vivobook-14',
    slug: 'asus-vivobook-14-oled',
    name: 'ASUS Vivobook 14 OLED',
    brand: 'ASUS',
    category: 'laptop',
    specs: {
      display: '14" OLED, 2.8K, 120Hz',
      processor: 'Intel Core Ultra 5 125H',
      ramStorage: '16GB / 512GB SSD',
      batteryCharging: '75 Wh, USB-C 65W',
      cameraOrPort: '2× USB-C, 2× USB-A, HDMI 1.4, jack audio',
      weight: '1,4 kg',
    },
    priceRef: 11_999_000,
    priceLabel: 'Rp11.999.000',
    lastChecked: '2026-12-11',
    inStock: true,
    inBoxNotes: 'Adaptor USB-C 65W. Windows 11 Home dan Office Home 2024 terpasang.',
    links: {
      shopee: 'https://shopee.co.id/',
      tiktok: 'https://www.tiktok.com/shop',
    },
  },
};

/** Ambil produk berdasarkan id; `undefined` jika id tidak dikenal (termasuk key bawaan objek). */
export function getAffiliateProduct(productId: string): AffiliateProduct | undefined {
  return Object.prototype.hasOwnProperty.call(AFFILIATE_PRODUCTS, productId)
    ? AFFILIATE_PRODUCTS[productId]
    : undefined;
}

/** Semua produk dalam satu kategori, diurutkan dari harga acuan termurah. */
export function getProductsByCategory(category: GadgetCategory): AffiliateProduct[] {
  return Object.values(AFFILIATE_PRODUCTS)
    .filter((product) => product.category === category)
    .sort((a, b) => a.priceRef - b.priceRef);
}

/** Potong data produk menjadi field yang dibutuhkan tombol affiliate saja. */
export function toAffiliateButtonData(product: AffiliateProduct): AffiliateButtonData {
  const { id, name, category, priceRef, inStock, links } = product;
  return { id, name, category, priceRef, inStock, links };
}
