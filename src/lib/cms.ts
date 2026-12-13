import { cacheTag } from 'next/cache';
import { ARTICLE_TYPE_LABEL, type ArticleType } from '@/data/article-types';
import { isGadgetCategory } from '@/data/categories';
import { createSupabaseServiceClient, runSupabaseQuery } from '@/lib/supabase';
import type { GadgetCategory } from '@/types/gadget';

export { ARTICLE_TYPE_LABEL, type ArticleType };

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

export type ArticleBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: readonly string[] }
  | { type: 'image'; url: string; alt?: string }
  | { type: 'customButton'; label: string; url: string; style: 'primary' | 'outline' }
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
  coverImage?: string;
  featuredProductIds: readonly string[];
  publishedAt: string;
  updatedAt: string;
  pros: readonly string[];
  cons: readonly string[];
  body: readonly ArticleBlock[];
}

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
        text: 'Daya tahan baterai 5.000 mAh mudah menembus satu hari penuh pemakaian aktif. Jika kamu mencari HP kelas Rp5 jutaan yang minim kompromi untuk pemakaian 3â€“4 tahun ke depan, Galaxy A56 5G layak masuk daftar utama.',
      },
    ],
  },
  {
    slug: 'perbandingan-tablet-kerja-xiaomi-pad-7-vs-tab-a9-plus',
    title: 'Xiaomi Pad 7 vs Samsung Galaxy Tab A9+: Pilih Mana untuk Kerja Ringan?',
    articleType: 'comparison',
    category: 'tablet',
    excerpt:
      'Membandingkan dua tablet Android populer untuk baca dokumen, rapat daring, dan catatan harian di rentang Rp3â€“5 jutaan.',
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
        text: 'Baterai 75 Wh mampu bertahan sekitar 8â€“9 jam untuk kerja dokumen dan peramban web. Di harga Rp11 jutaan, Vivobook 14 OLED cocok untuk mahasiswa maupun pekerja hybrid.',
      },
    ],
  },
];

export const ARTICLE_COLUMNS =
  'id, slug, title, article_type, category, excerpt, cover_image, featured_product_ids, pros, cons, body, published_at, updated_at, is_published';

interface ArticleRow {
  id?: unknown;
  slug?: unknown;
  title?: unknown;
  article_type?: unknown;
  category?: unknown;
  excerpt?: unknown;
  cover_image?: unknown;
  featured_product_ids?: unknown;
  published_at?: unknown;
  updated_at?: unknown;
  pros?: unknown;
  cons?: unknown;
  body?: unknown;
  is_published?: unknown;
}

export interface AdminArticle extends Article {
  id?: string;
  isPublished: boolean;
  rawBodyText: string;
}

export function blocksToMarkdownText(blocks: readonly ArticleBlock[]): string {
  const sections: string[] = [];
  for (const block of blocks) {
    if (block.type === 'h2') {
      sections.push(`## ${block.text}`);
    } else if (block.type === 'h3') {
      sections.push(`### ${block.text}`);
    } else if (block.type === 'p') {
      sections.push(block.text);
    } else if (block.type === 'ul') {
      sections.push(block.items.map((item) => `- ${item}`).join('\n'));
    } else if (block.type === 'image') {
      sections.push(`![${block.alt ?? ''}](${block.url})`);
    } else if (block.type === 'customButton') {
      sections.push(`{{button:${block.label}|${block.url}|${block.style}}}`);
    } else if (block.type === 'affiliateCta' || block.type === 'affiliateButtonBlock') {
      sections.push(`{{product:${block.productId}}}`);
    }
  }
  return sections.join('\n\n');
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

function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

export function normalizeSafeUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

const IMAGE_LINE_REGEX = /^!\[([^\]]*)\]\((\S+)\)$/;
const PRODUCT_SHORTCODE_REGEX = /^\{\{product:([a-z0-9][a-z0-9_-]{0,120})\}\}$/i;
const BUTTON_SHORTCODE_REGEX = /^\{\{button:([^|{}]+)\|([^|{}]+)(?:\|(primary|outline))?\}\}$/i;

/** Mengubah body teks sederhana ("## ", "### ", "- ", gambar, shortcode) menjadi blok artikel. */
export function parseTextBody(raw: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let listItems: string[] = [];
  let paragraph: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'ul', items: listItems });
      listItems = [];
    }
  };
  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'p', text: paragraph.join(' ') });
      paragraph = [];
    }
  };

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      const item = line.replace(/^[-*]\s+/, '').trim();
      if (item) listItems.push(item);
      continue;
    }

    flushList();

    const imgMatch = line.match(IMAGE_LINE_REGEX);
    if (imgMatch) {
      const url = normalizeSafeUrl(imgMatch[2]);
      flushParagraph();
      if (url) {
        blocks.push({ type: 'image', url, alt: imgMatch[1].trim() || undefined });
      }
      continue;
    }

    const productMatch = line.match(PRODUCT_SHORTCODE_REGEX);
    if (productMatch) {
      flushParagraph();
      blocks.push({ type: 'affiliateButtonBlock', productId: productMatch[1].trim().toLowerCase() });
      continue;
    }

    const buttonMatch = line.match(BUTTON_SHORTCODE_REGEX);
    if (buttonMatch) {
      const label = buttonMatch[1].trim();
      const url = normalizeSafeUrl(buttonMatch[2]);
      const style = buttonMatch[3]?.toLowerCase() === 'outline' ? 'outline' : 'primary';
      flushParagraph();
      if (label && url) {
        blocks.push({ type: 'customButton', label, url, style });
      }
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      const text = line.slice(4).trim();
      if (text) blocks.push({ type: 'h3', text });
    } else if (line.startsWith('## ')) {
      flushParagraph();
      const text = line.slice(3).trim();
      if (text) blocks.push({ type: 'h2', text });
    } else {
      paragraph.push(line);
    }
  }

  flushParagraph();
  flushList();
  return blocks;
}

function normalizeBlock(item: unknown): ArticleBlock | undefined {
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return undefined;
  }

  const record = item as Record<string, unknown>;

  switch (record.type) {
    case 'h2':
    case 'h3':
    case 'p': {
      const text = typeof record.text === 'string' ? record.text.trim() : '';
      return text ? { type: record.type, text } : undefined;
    }
    case 'ul': {
      const items = normalizeStringArray(record.items);
      return items.length > 0 ? { type: 'ul', items } : undefined;
    }
    case 'image': {
      const url = normalizeSafeUrl(record.url);
      return url ? { type: 'image', url, alt: optionalText(record.alt) } : undefined;
    }
    case 'customButton': {
      const label = optionalText(record.label);
      const url = normalizeSafeUrl(record.url);
      const style = record.style === 'outline' ? 'outline' : 'primary';
      return label && url ? { type: 'customButton', label, url, style } : undefined;
    }
    case 'affiliateCta':
    case 'affiliateButtonBlock': {
      const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
      return productId
        ? { type: 'affiliateButtonBlock', productId, note: optionalText(record.note) }
        : undefined;
    }
    case 'specComparisonBlock': {
      const productIds = normalizeUniqueStringArray(record.productIds);
      return productIds.length > 0
        ? { type: 'specComparisonBlock', title: optionalText(record.title), productIds }
        : undefined;
    }
    case 'productSpotlightBlock': {
      const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
      return productId
        ? {
            type: 'productSpotlightBlock',
            productId,
            badge: optionalText(record.badge),
            summary: optionalText(record.summary),
          }
        : undefined;
    }
    default:
      return undefined;
  }
}

function normalizeBody(rawBody: unknown): ArticleBlock[] {
  if (typeof rawBody === 'string') {
    const trimmed = rawBody.trim();
    if (trimmed.startsWith('[')) {
      try {
        return normalizeBody(JSON.parse(trimmed));
      } catch {
        return parseTextBody(trimmed);
      }
    }
    return parseTextBody(trimmed);
  }

  if (!Array.isArray(rawBody)) {
    return [];
  }

  return rawBody
    .map((item) => normalizeBlock(item))
    .filter((block): block is ArticleBlock => Boolean(block));
}

function normalizeArticleRow(raw: unknown): Article | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }

  const record = raw as ArticleRow;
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
    !isArticleType(record.article_type)
  ) {
    return undefined;
  }

  const excerpt = typeof record.excerpt === 'string' ? record.excerpt.trim() : '';
  const coverImage = normalizeSafeUrl(record.cover_image);
  const publishedAt = isValidDateString(record.published_at)
    ? record.published_at.trim()
    : DEFAULT_ARTICLE_DATE;
  const updatedAt = isValidDateString(record.updated_at) ? record.updated_at.trim() : publishedAt;

  return {
    slug,
    title,
    articleType: record.article_type,
    category: record.category,
    excerpt,
    coverImage,
    featuredProductIds: normalizeUniqueStringArray(record.featured_product_ids),
    publishedAt,
    updatedAt,
    pros: normalizeStringArray(record.pros),
    cons: normalizeStringArray(record.cons),
    body: normalizeBody(record.body),
  };
}

function normalizeArticleRows(rows: unknown): Article[] {
  if (!Array.isArray(rows)) {
    return [];
  }
  return rows
    .map((row) => normalizeArticleRow(row))
    .filter((article): article is Article => Boolean(article));
}

export async function getAllArticles(): Promise<readonly Article[]> {
  'use cache';
  cacheTag('articles');

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('articles')
      .select(ARTICLE_COLUMNS)
      .eq('is_published', true)
      .order('published_at', { ascending: false }),
  );
  if (!res.ok) {
    return ARTICLES;
  }

  return normalizeArticleRows(res.data);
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

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('articles')
      .select(ARTICLE_COLUMNS)
      .eq('slug', cleanSlug)
      .eq('is_published', true)
      .limit(1),
  );
  if (!res.ok) {
    return ARTICLES.find((article) => article.slug === cleanSlug);
  }

  return normalizeArticleRows(res.data).find((article) => article.slug === cleanSlug);
}

export async function getArticlesByCategory(category: GadgetCategory): Promise<Article[]> {
  'use cache';
  cacheTag('articles', `category:${category}`);

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('articles')
      .select(ARTICLE_COLUMNS)
      .eq('is_published', true)
      .eq('category', category)
      .order('published_at', { ascending: false }),
  );
  if (!res.ok) {
    return ARTICLES.filter((article) => article.category === category);
  }

  return normalizeArticleRows(res.data).filter((article) => article.category === category);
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

export async function getAdminArticles(): Promise<{
  articles: AdminArticle[];
  fromSupabase: boolean;
}> {
  const fallback: AdminArticle[] = ARTICLES.map((article) => ({
    ...article,
    isPublished: true,
    rawBodyText: blocksToMarkdownText(article.body),
  }));

  const service = createSupabaseServiceClient();
  if (!service) {
    return { articles: fallback, fromSupabase: false };
  }

  try {
    const { data, error } = await service
      .from('articles')
      .select(ARTICLE_COLUMNS)
      .order('updated_at', { ascending: false });

    if (error) {
      console.warn(`Query admin artikel gagal: ${error.message}`);
      return { articles: fallback, fromSupabase: false };
    }

    if (!Array.isArray(data)) {
      return { articles: [], fromSupabase: true };
    }

    const articles: AdminArticle[] = [];
    for (const raw of data) {
      const normalized = normalizeArticleRow(raw);
      if (!normalized) continue;
      const row = raw as ArticleRow;
      articles.push({
        ...normalized,
        id: typeof row.id === 'string' ? row.id : undefined,
        isPublished: row.is_published === undefined ? false : Boolean(row.is_published),
        rawBodyText: blocksToMarkdownText(normalized.body),
      });
    }

    return { articles, fromSupabase: true };
  } catch (error) {
    console.warn('Query admin artikel gagal:', error);
    return { articles: fallback, fromSupabase: false };
  }
}
