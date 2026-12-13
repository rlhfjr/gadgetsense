import { cacheTag } from 'next/cache';
import { fetchSanityQuery } from '@/sanity/client';
import {
  ALL_ARTICLES_QUERY,
  ARTICLES_BY_CATEGORY_QUERY,
  ARTICLE_BY_SLUG_QUERY,
} from '@/sanity/queries';
import type { GadgetCategory } from '@/types/gadget';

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

interface SanityRawSpan {
  _type?: string;
  text?: string;
}

interface SanityRawBlock {
  _type?: string;
  style?: string;
  listItem?: string;
  children?: readonly SanityRawSpan[];
  productId?: string;
  note?: string;
  title?: string;
  productIds?: readonly string[];
  badge?: string;
  summary?: string;
}

interface SanityRawArticle {
  slug?: string;
  title?: string;
  articleType?: ArticleType;
  category?: GadgetCategory;
  excerpt?: string;
  featuredProductIds?: readonly string[];
  publishedAt?: string;
  updatedAt?: string;
  pros?: readonly string[];
  cons?: readonly string[];
  body?: readonly SanityRawBlock[];
}

function extractBlockText(block: SanityRawBlock): string {
  return (block.children ?? []).map((child) => child.text ?? '').join('').trim();
}

function normalizeSanityBody(rawBody: readonly SanityRawBlock[]): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let pendingListItems: string[] = [];

  const flushList = () => {
    if (pendingListItems.length > 0) {
      blocks.push({ type: 'ul', items: pendingListItems });
      pendingListItems = [];
    }
  };

  for (const item of rawBody) {
    if (item._type === 'block') {
      const text = extractBlockText(item);
      if (!text) continue;

      if (item.listItem === 'bullet') {
        pendingListItems.push(text);
        continue;
      }

      flushList();

      if (item.style === 'h2') {
        blocks.push({ type: 'h2', text });
      } else if (item.style === 'h3') {
        blocks.push({ type: 'h3', text });
      } else {
        blocks.push({ type: 'p', text });
      }
      continue;
    }

    flushList();

    if (item._type === 'affiliateButtonBlock' && item.productId) {
      blocks.push({
        type: 'affiliateButtonBlock',
        productId: item.productId,
        note: item.note,
      });
    } else if (
      item._type === 'specComparisonBlock' &&
      Array.isArray(item.productIds) &&
      item.productIds.length > 0
    ) {
      blocks.push({
        type: 'specComparisonBlock',
        title: item.title,
        productIds: item.productIds,
      });
    } else if (item._type === 'productSpotlightBlock' && item.productId) {
      blocks.push({
        type: 'productSpotlightBlock',
        productId: item.productId,
        badge: item.badge,
        summary: item.summary,
      });
    }
  }

  flushList();
  return blocks;
}

function normalizeSanityArticle(raw: SanityRawArticle | null): Article | undefined {
  if (!raw?.slug || !raw.title || !raw.category || !raw.articleType) {
    return undefined;
  }

  return {
    slug: raw.slug,
    title: raw.title,
    articleType: raw.articleType,
    category: raw.category,
    excerpt: raw.excerpt ?? '',
    featuredProductIds: raw.featuredProductIds ?? [],
    publishedAt: raw.publishedAt ?? '2026-12-01',
    updatedAt: raw.updatedAt ?? raw.publishedAt ?? '2026-12-01',
    pros: raw.pros ?? [],
    cons: raw.cons ?? [],
    body: normalizeSanityBody(raw.body ?? []),
  };
}

export async function getAllArticles(): Promise<readonly Article[]> {
  'use cache';
  cacheTag('articles');

  const rawArticles = await fetchSanityQuery<readonly SanityRawArticle[]>(ALL_ARTICLES_QUERY);
  if (!rawArticles) {
    return ARTICLES;
  }

  return rawArticles
    .map((item) => normalizeSanityArticle(item))
    .filter((item): item is Article => Boolean(item));
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  'use cache';
  cacheTag('articles', `article:${slug}`);

  const rawArticle = await fetchSanityQuery<SanityRawArticle>(ARTICLE_BY_SLUG_QUERY, { slug });
  if (rawArticle === null) {
    return ARTICLES.find((article) => article.slug === slug);
  }

  return normalizeSanityArticle(rawArticle);
}

export async function getArticlesByCategory(category: GadgetCategory): Promise<Article[]> {
  'use cache';
  cacheTag('articles', `category:${category}`);

  const rawArticles = await fetchSanityQuery<readonly SanityRawArticle[]>(
    ARTICLES_BY_CATEGORY_QUERY,
    { category },
  );

  if (!rawArticles) {
    return ARTICLES.filter((article) => article.category === category);
  }

  return rawArticles
    .map((item) => normalizeSanityArticle(item))
    .filter((item): item is Article => Boolean(item));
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
