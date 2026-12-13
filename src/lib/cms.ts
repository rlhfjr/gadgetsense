import { cacheTag } from 'next/cache';
import { isGadgetCategory } from '@/data/categories';
import { fetchSanityResult } from '@/sanity/client';
import {
  ALL_ARTICLES_QUERY,
  ARTICLES_BY_CATEGORY_QUERY,
  ARTICLE_BY_SLUG_QUERY,
} from '@/sanity/queries';
import type { GadgetCategory } from '@/types/gadget';

export const ARTICLE_PLACEHOLDER_SLUG = '__placeholder__';

export function isValidArticleSlug(slug: string): boolean {
  const trimmed = slug.trim();
  if (!trimmed || trimmed === ARTICLE_PLACEHOLDER_SLUG || trimmed.length > 200) {
    return false;
  }
  if (
    /\s/.test(trimmed) ||
    trimmed.includes('/') ||
    trimmed.includes('?') ||
    trimmed.includes('#') ||
    trimmed.includes('..')
  ) {
    return false;
  }
  return true;
}

export type ArticleType = 'review' | 'comparison' | 'guide';

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: readonly string[] }
  | { type: 'affiliateCta'; productId: string; note?: string }
  | { type: 'affiliateButtonBlock'; productId: string; note?: string }
  | { type: 'specComparisonBlock'; title?: string; productIds: readonly string[] }
  | { type: 'productSpotlightBlock'; productId: string; badge?: string; summary?: string };

export interface Article {
  slug: string;
  title: string;
  articleType: ArticleType;
  category: GadgetCategory;
  excerpt: string;
  featuredProductIds: readonly string[];
  publishedAt: string;
  updatedAt: string;
  pros: readonly string[];
  cons: readonly string[];
  body: readonly ArticleBlock[];
}

export const ARTICLE_TYPE_LABEL: Record<ArticleType, string> = {
  review: 'Ulasan',
  comparison: 'Perbandingan',
  guide: 'Panduan Beli',
};

export const ARTICLES: readonly Article[] = [
  {
    slug: 'ulasan-samsung-galaxy-a56-5g',
    title: 'Ulasan Samsung Galaxy A56 5G: Layar Cerah, Dukungan Update Panjang',
    articleType: 'review',
    category: 'hp',
    excerpt:
      'Galaxy A56 5G membawa layar Super AMOLED 120Hz yang nyaman di luar ruangan dan Exynos 1580 yang stabil untuk pemakaian harian.',
    featuredProductIds: ['hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
    publishedAt: '2026-12-08',
    updatedAt: '2026-12-10',
    pros: [
      'Layar Super AMOLED 120Hz terang dan akurat untuk baca artikel maupun nonton.',
      'Performa Exynos 1580 konsisten untuk multitasking tanpa cepat panas.',
      'Baterai 5.000 mAh awet seharian dengan pengisian 45W.',
    ],
    cons: [
      'Kepala charger tidak disertakan di dalam boks penjualan.',
      'Kamera makro 5MP terasa sekadar pelengkap.',
    ],
    body: [
      {
        type: 'h2',
        text: 'Desain dan Kenyamanan Layar',
      },
      {
        type: 'p',
        text: 'Samsung mempertahankan bodi datar dengan rangka aluminium tipis yang terasa kokoh di tangan. Bobot 198 gram masih nyaman dipakai membaca atau membalas pesan dengan satu tangan.',
      },
      {
        type: 'p',
        text: 'Panel Super AMOLED 6,7 inci beresolusi FHD+ dan refresh rate 120Hz tetap terbaca jelas di bawah matahari siang. Reproduksi warnanya tidak berlebihan saat mode Natural diaktifkan.',
      },
      {
        type: 'h2',
        text: 'Performa Harian dan Kamera',
      },
      {
        type: 'p',
        text: 'Chipset Exynos 1580 dipadukan dengan RAM 8GB dan memori 256GB cukup lapang untuk aplikasi kerja, media sosial, dan gim populer pada setelan menengah-tinggi.',
      },
      {
        type: 'ul',
        items: [
          'Kamera utama 50MP menghasilkan foto siang hari yang tajam dengan rentang dinamis rapi.',
          'Kamera ultrawide 12MP konsisten warnanya dengan lensa utama.',
          'Perekaman video 4K stabil untuk dokumentasi kasual.',
        ],
      },
      {
        type: 'h2',
        text: 'Baterai dan Kesimpulan Awal',
      },
      {
        type: 'p',
        text: 'Daya tahan baterai 5.000 mAh mudah menembus satu hari penuh pemakaian aktif. Jika kamu mencari HP kelas Rp5 jutaan yang minim kompromi untuk pemakaian 3–4 tahun ke depan, Galaxy A56 5G layak masuk daftar utama.',
      },
    ],
  },
  {
    slug: 'perbandingan-tablet-kerja-xiaomi-pad-7-vs-tab-a9-plus',
    title: 'Xiaomi Pad 7 vs Samsung Galaxy Tab A9+: Pilih Mana untuk Kerja Ringan?',
    articleType: 'comparison',
    category: 'tablet',
    excerpt:
      'Membandingkan dua tablet Android populer untuk baca dokumen, rapat daring, dan catatan harian di rentang Rp3–5 jutaan.',
    featuredProductIds: ['tablet-xiaomi-pad-7', 'tablet-samsung-tab-a9-plus'],
    publishedAt: '2026-12-06',
    updatedAt: '2026-12-09',
    pros: [
      'Xiaomi Pad 7 unggul jauh di ketajaman layar 3.2K 144Hz dan performa Snapdragon 7+ Gen 3.',
      'Galaxy Tab A9+ lebih terjangkau dengan ekosistem One UI yang rapi untuk split-screen.',
    ],
    cons: [
      'Stok Xiaomi Pad 7 sering kosong di toko resmi saat periode promo.',
      'Galaxy Tab A9+ masih memakai pengisian daya 15W yang tergolong lambat.',
    ],
    body: [
      {
        type: 'h2',
        text: 'Layar dan Rasio Baca Dokumen',
      },
      {
        type: 'p',
        text: 'Xiaomi Pad 7 memakai panel 11,2 inci beresolusi 3.2K dengan refresh rate 144Hz yang membuat teks PDF dan spreadsheet tampak sangat tajam. Galaxy Tab A9+ hadir dengan layar 11 inci WUXGA 90Hz yang cukup memadai untuk kelas harganya.',
      },
      {
        type: 'h2',
        text: 'Performa Multitasking dan Aksesori',
      },
      {
        type: 'p',
        text: 'Snapdragon 7+ Gen 3 di Xiaomi Pad 7 memberi ruang ekstra saat membuka banyak tab browser atau mengedit foto ringan. Sementara Snapdragon 695 di Tab A9+ lebih cocok untuk panggilan video, catatan, dan streaming.',
      },
      {
        type: 'h2',
        text: 'Siapa yang Harus Memilih Mana?',
      },
      {
        type: 'p',
        text: 'Pilih Xiaomi Pad 7 jika anggaran mendekati Rp5,5 juta dan layar tajam jadi prioritas. Jika dana di kisaran Rp3,5 juta dan butuh tablet stabil yang mudah ditemukan stoknya, Samsung Galaxy Tab A9+ lebih masuk akal.',
      },
    ],
  },
  {
    slug: 'ulasan-asus-vivobook-14-oled-core-ultra-5',
    title: 'Ulasan ASUS Vivobook 14 OLED: Laptop Ringkas 1,4 kg untuk Kerja & Kuliah',
    articleType: 'review',
    category: 'laptop',
    excerpt:
      'Layar OLED 2.8K, prosesor Intel Core Ultra 5 125H, dan baterai 75 Wh dalam bodi 1,4 kg menjadikan Vivobook 14 OLED paket kerja yang seimbang.',
    featuredProductIds: ['laptop-asus-vivobook-14'],
    publishedAt: '2026-12-09',
    updatedAt: '2026-12-11',
    pros: [
      'Layar OLED 14 inci 2.8K 120Hz sangat nyaman untuk menyunting teks dan warna.',
      'Port lengkap: dua USB-C, dua USB-A, HDMI, dan jack audio tanpa perlu dongle.',
      'Sudah termasuk Windows 11 Home dan Office Home 2024.',
    ],
    cons: [
      'HDMI masih versi 1.4, membatasi output 4K pada 30Hz.',
      'Permukaan layar glossy memantulkan cahaya lampu di ruangan terang.',
    ],
    body: [
      {
        type: 'h2',
        text: 'Portabilitas dan Kelengkapan Port',
      },
      {
        type: 'p',
        text: 'Dengan bobot 1,4 kg, laptop ini mudah masuk ke tas harian tanpa membebani bahu. Kehadiran dua port USB-A dan HDMI penuh membuat presentasi di kampus atau kantor tetap praktis.',
      },
      {
        type: 'h2',
        text: 'Kualitas Layar dan Keyboard',
      },
      {
        type: 'p',
        text: 'Panel OLED 2.8K 120Hz memberi kontras tinggi dan teks yang tajam. Jarak tekan keyboard cukup dalam dan senyap untuk mengetik laporan panjang.',
      },
      {
        type: 'h2',
        text: 'Baterai dan Nilai Beli',
      },
      {
        type: 'p',
        text: 'Baterai 75 Wh mampu bertahan sekitar 8–9 jam untuk kerja dokumen dan peramban web. Di harga Rp11 jutaan, Vivobook 14 OLED cocok untuk mahasiswa maupun pekerja hybrid.',
      },
    ],
  },
];

interface SanityRawArticle {
  slug?: unknown;
  title?: unknown;
  articleType?: unknown;
  category?: unknown;
  excerpt?: unknown;
  featuredProductIds?: unknown;
  publishedAt?: unknown;
  updatedAt?: unknown;
  pros?: unknown;
  cons?: unknown;
  body?: unknown;
}

const DEFAULT_ARTICLE_DATE = '2026-12-01';

function isArticleType(value: unknown): value is ArticleType {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(ARTICLE_TYPE_LABEL, value)
  );
}

function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  return Boolean(trimmed) && !Number.isNaN(new Date(trimmed).getTime());
}

function normalizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) {
        result.push(trimmed);
      }
    }
  }
  return result;
}

function normalizeUniqueStringArray(raw: unknown): string[] {
  return Array.from(new Set(normalizeStringArray(raw)));
}

function extractBlockText(block: unknown): string {
  if (!block || typeof block !== 'object' || Array.isArray(block)) {
    return '';
  }

  const children = (block as { children?: unknown }).children;
  if (!Array.isArray(children)) {
    return '';
  }

  return children
    .map((child) => {
      if (!child || typeof child !== 'object' || Array.isArray(child)) {
        return '';
      }
      const text = (child as { text?: unknown }).text;
      return typeof text === 'string' ? text : '';
    })
    .join('')
    .trim();
}

function normalizeSanityBody(rawBody: unknown): ArticleBlock[] {
  if (!Array.isArray(rawBody)) {
    return [];
  }

  const blocks: ArticleBlock[] = [];
  let pendingListItems: string[] = [];

  const flushList = () => {
    if (pendingListItems.length > 0) {
      blocks.push({ type: 'ul', items: pendingListItems });
      pendingListItems = [];
    }
  };

  for (const item of rawBody) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      continue;
    }

    const record = item as Record<string, unknown>;

    if (record._type === 'block') {
      const text = extractBlockText(record);
      if (!text) continue;

      if (record.listItem === 'bullet') {
        pendingListItems.push(text);
        continue;
      }

      flushList();

      if (record.style === 'h2') {
        blocks.push({ type: 'h2', text });
      } else if (record.style === 'h3') {
        blocks.push({ type: 'h3', text });
      } else {
        blocks.push({ type: 'p', text });
      }
      continue;
    }

    flushList();

    if (record._type === 'affiliateButtonBlock') {
      const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
      if (productId) {
        blocks.push({
          type: 'affiliateButtonBlock',
          productId,
          note: typeof record.note === 'string' ? record.note.trim() || undefined : undefined,
        });
      }
    } else if (record._type === 'specComparisonBlock') {
      const productIds = normalizeUniqueStringArray(record.productIds);
      if (productIds.length > 0) {
        blocks.push({
          type: 'specComparisonBlock',
          title: typeof record.title === 'string' ? record.title.trim() || undefined : undefined,
          productIds,
        });
      }
    } else if (record._type === 'productSpotlightBlock') {
      const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
      if (productId) {
        blocks.push({
          type: 'productSpotlightBlock',
          productId,
          badge: typeof record.badge === 'string' ? record.badge.trim() || undefined : undefined,
          summary:
            typeof record.summary === 'string' ? record.summary.trim() || undefined : undefined,
        });
      }
    }
  }

  flushList();
  return blocks;
}

function normalizeSanityArticle(raw: unknown): Article | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }

  const record = raw as SanityRawArticle;
  if (typeof record.slug !== 'string' || typeof record.title !== 'string') {
    return undefined;
  }

  const slug = record.slug.trim();
  const title = record.title.trim();
  if (
    !title ||
    !isValidArticleSlug(slug) ||
    typeof record.category !== 'string' ||
    !isGadgetCategory(record.category) ||
    !isArticleType(record.articleType)
  ) {
    return undefined;
  }

  const excerpt = typeof record.excerpt === 'string' ? record.excerpt.trim() : '';
  const publishedAt = isValidDateString(record.publishedAt)
    ? record.publishedAt.trim()
    : DEFAULT_ARTICLE_DATE;
  const updatedAt = isValidDateString(record.updatedAt) ? record.updatedAt.trim() : publishedAt;

  return {
    slug,
    title,
    articleType: record.articleType,
    category: record.category,
    excerpt,
    featuredProductIds: normalizeUniqueStringArray(record.featuredProductIds),
    publishedAt,
    updatedAt,
    pros: normalizeStringArray(record.pros),
    cons: normalizeStringArray(record.cons),
    body: normalizeSanityBody(record.body),
  };
}

export async function getAllArticles(): Promise<readonly Article[]> {
  'use cache';
  cacheTag('articles');

  const res = await fetchSanityResult<readonly SanityRawArticle[]>(ALL_ARTICLES_QUERY);
  if (!res.ok) {
    return ARTICLES;
  }

  if (!Array.isArray(res.data)) {
    return [];
  }

  return res.data
    .map((item) => normalizeSanityArticle(item))
    .filter((item): item is Article => Boolean(item));
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  'use cache';

  const cleanSlug = slug.trim();
  if (!cleanSlug || cleanSlug === ARTICLE_PLACEHOLDER_SLUG) {
    return undefined;
  }

  const articleTag = `article:${cleanSlug}`;
  if (articleTag.length <= 256) {
    cacheTag('articles', articleTag);
  } else {
    cacheTag('articles');
  }

  const res = await fetchSanityResult<SanityRawArticle>(ARTICLE_BY_SLUG_QUERY, {
    slug: cleanSlug,
  });
  if (!res.ok) {
    return ARTICLES.find((article) => article.slug === cleanSlug);
  }

  if (!res.data || typeof res.data !== 'object' || Array.isArray(res.data)) {
    return undefined;
  }

  return normalizeSanityArticle(res.data);
}

export async function getArticlesByCategory(category: GadgetCategory): Promise<Article[]> {
  'use cache';
  cacheTag('articles', `category:${category}`);

  const res = await fetchSanityResult<readonly SanityRawArticle[]>(
    ARTICLES_BY_CATEGORY_QUERY,
    { category },
  );

  if (!res.ok) {
    return ARTICLES.filter((article) => article.category === category);
  }

  if (!Array.isArray(res.data)) {
    return [];
  }

  return res.data
    .map((item) => normalizeSanityArticle(item))
    .filter((item): item is Article => Boolean(item))
    .filter((article) => article.category === category);
}

export async function getRelatedArticles(current: Article, limit = 2): Promise<Article[]> {
  const all = await getAllArticles();
  const sameCategory = all.filter(
    (article) => article.slug !== current.slug && article.category === current.category,
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = all.filter(
    (article) => article.slug !== current.slug && article.category !== current.category,
  );
  return [...sameCategory, ...others].slice(0, limit);
}
