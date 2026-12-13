'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isGadgetCategory } from '@/data/categories';
import {
  clearAdminSessionCookie,
  getAuthenticatedAdmin,
  isAllowedAdminEmail,
  setAdminSessionCookie,
} from '@/lib/admin-auth';
import { isValidArticleSlug, normalizeSafeUrl, parseTextBody, type ArticleType } from '@/lib/cms';
import { revalidatePublicContent } from '@/lib/revalidate';
import {
  createSupabaseReadClient,
  createSupabaseServiceClient,
  isSupabaseConfigured,
} from '@/lib/supabase';
import type { GadgetCategory, GadgetSpecs } from '@/types/gadget';

export interface AuthActionState {
  error: string | null;
}

export interface MutationResult {
  ok: boolean;
  error?: string;
}

export interface SaveArticleInput {
  id?: string;
  title: string;
  slug: string;
  articleType: ArticleType;
  category: GadgetCategory;
  excerpt: string;
  coverImage: string;
  featuredProductIds: string[];
  pros: string[];
  cons: string[];
  bodyText: string;
  publishedAt: string;
  isPublished: boolean;
}

export interface UploadImageResult {
  ok: boolean;
  url?: string;
  error?: string;
}

export interface SaveProductInput {
  isEditing: boolean;
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: GadgetCategory;
  priceRef: number;
  priceLabel: string;
  lastChecked: string;
  inStock: boolean;
  inBoxNotes: string;
  shopee: string;
  tiktok: string;
  specs: GadgetSpecs;
  isActive: boolean;
}

const VALID_ID_REGEX = /^[a-z0-9][a-z0-9_-]{0,120}$/;

function isValidArticleType(value: string): value is ArticleType {
  return value === 'review' || value === 'comparison' || value === 'guide';
}

function cleanStringList(items: readonly string[]): string[] {
  return items.map((item) => item.trim()).filter(Boolean);
}

async function requireAdminService() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return { ok: false as const, error: 'Sesi admin tidak valid atau sudah berakhir.' };
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return {
      ok: false as const,
      error: 'SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi di server.',
    };
  }

  return { ok: true as const, admin, service };
}

export async function loginAdminAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { error: 'Konfigurasi Supabase belum lengkap.' };
  }

  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.' };
  }

  const client = createSupabaseReadClient();
  if (!client) {
    return { error: 'Client Supabase tidak tersedia.' };
  }

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session?.access_token || !data.user?.email) {
    return { error: 'Email atau password tidak valid.' };
  }

  if (!isAllowedAdminEmail(data.user.email)) {
    return { error: 'Akun ini tidak memiliki izin akses admin.' };
  }

  await setAdminSessionCookie(data.session.access_token);
  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect('/admin/login');
}

export async function saveArticleAction(input: SaveArticleInput): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const title = input.title.trim();
  const slug = input.slug.trim().toLowerCase();
  const excerpt = input.excerpt.trim();

  if (!title) return { ok: false, error: 'Judul artikel wajib diisi.' };
  if (!isValidArticleSlug(slug)) {
    return {
      ok: false,
      error: 'Slug tidak valid. Gunakan huruf kecil, angka, tanda hubung (-), atau underscore (_).',
    };
  }
  if (!isValidArticleType(input.articleType)) {
    return { ok: false, error: 'Jenis artikel tidak valid.' };
  }
  if (!isGadgetCategory(input.category)) {
    return { ok: false, error: 'Kategori artikel tidak valid.' };
  }

  const blocks = parseTextBody(input.bodyText);
  const publishedAt = input.publishedAt.trim() || new Date().toISOString().slice(0, 10);

  const row = {
    slug,
    title,
    article_type: input.articleType,
    category: input.category,
    excerpt,
    cover_image: normalizeSafeUrl(input.coverImage) ?? null,
    featured_product_ids: Array.from(new Set(cleanStringList(input.featuredProductIds))),
    pros: cleanStringList(input.pros),
    cons: cleanStringList(input.cons),
    body: blocks,
    published_at: publishedAt,
    is_published: Boolean(input.isPublished),
  };

  const query = input.id
    ? auth.service.from('articles').update(row).eq('id', input.id)
    : auth.service.from('articles').insert(row);

  const { error } = await query;
  if (error) {
    return { ok: false, error: `Gagal menyimpan artikel: ${error.message}` };
  }

  revalidatePublicContent({ slugs: [slug], categories: [input.category] });
  revalidatePath('/admin');
  return { ok: true };
}

export async function toggleArticlePublishAction(params: {
  id?: string;
  slug: string;
  category: GadgetCategory;
  nextPublished: boolean;
}): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const target = params.id
    ? auth.service.from('articles').update({ is_published: params.nextPublished }).eq('id', params.id)
    : auth.service
        .from('articles')
        .update({ is_published: params.nextPublished })
        .eq('slug', params.slug);

  const { error } = await target;
  if (error) {
    return { ok: false, error: `Gagal memperbarui status artikel: ${error.message}` };
  }

  revalidatePublicContent({ slugs: [params.slug], categories: [params.category] });
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteArticleAction(params: {
  id?: string;
  slug: string;
  category: GadgetCategory;
}): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const target = params.id
    ? auth.service.from('articles').delete().eq('id', params.id)
    : auth.service.from('articles').delete().eq('slug', params.slug);

  const { error } = await target;
  if (error) {
    return { ok: false, error: `Gagal menghapus artikel: ${error.message}` };
  }

  revalidatePublicContent({ slugs: [params.slug], categories: [params.category] });
  revalidatePath('/admin');
  return { ok: true };
}

export async function saveProductAction(input: SaveProductInput): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const id = input.id.trim().toLowerCase();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();
  const brand = input.brand.trim();

  if (!VALID_ID_REGEX.test(id)) {
    return { ok: false, error: 'ID produk hanya boleh huruf kecil, angka, tanda hubung (-), atau _.' };
  }
  if (!isValidArticleSlug(slug)) {
    return { ok: false, error: 'Slug produk tidak valid.' };
  }
  if (!name || !brand) {
    return { ok: false, error: 'Nama dan brand produk wajib diisi.' };
  }
  if (!isGadgetCategory(input.category)) {
    return { ok: false, error: 'Kategori produk tidak valid.' };
  }

  const priceRef = Number.isFinite(input.priceRef) && input.priceRef >= 0 ? Math.round(input.priceRef) : 0;
  const priceLabel = input.priceLabel.trim() || `Rp${priceRef.toLocaleString('id-ID')}`;
  const lastChecked = input.lastChecked.trim() || new Date().toISOString().slice(0, 10);

  const row = {
    id,
    slug,
    name,
    brand,
    category: input.category,
    price_ref: priceRef,
    price_label: priceLabel,
    last_checked: lastChecked,
    in_stock: Boolean(input.inStock),
    in_box_notes: input.inBoxNotes.trim() || null,
    links: {
      shopee: input.shopee.trim(),
      tiktok: input.tiktok.trim(),
    },
    specs: {
      display: input.specs.display.trim() || '-',
      processor: input.specs.processor.trim() || '-',
      ramStorage: input.specs.ramStorage.trim() || '-',
      batteryCharging: input.specs.batteryCharging.trim() || '-',
      cameraOrPort: input.specs.cameraOrPort.trim() || '-',
      weight: input.specs.weight.trim() || '-',
    },
    is_active: Boolean(input.isActive),
  };

  const query = input.isEditing
    ? auth.service.from('affiliate_products').update(row).eq('id', id)
    : auth.service.from('affiliate_products').upsert(row, { onConflict: 'id' });

  const { error } = await query;
  if (error) {
    return { ok: false, error: `Gagal menyimpan produk: ${error.message}` };
  }

  revalidatePublicContent({ categories: [input.category], productIds: [id] });
  revalidatePath('/admin');
  return { ok: true };
}

export async function toggleProductStockAction(params: {
  id: string;
  category: GadgetCategory;
  nextInStock: boolean;
}): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.service
    .from('affiliate_products')
    .update({ in_stock: params.nextInStock })
    .eq('id', params.id);

  if (error) {
    return { ok: false, error: `Gagal memperbarui stok: ${error.message}` };
  }

  revalidatePublicContent({ categories: [params.category], productIds: [params.id] });
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteProductAction(params: {
  id: string;
  category: GadgetCategory;
}): Promise<MutationResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.service.from('affiliate_products').delete().eq('id', params.id);
  if (error) {
    return { ok: false, error: `Gagal menghapus produk: ${error.message}` };
  }

  revalidatePublicContent({ categories: [params.category], productIds: [params.id] });
  revalidatePath('/admin');
  return { ok: true };
}

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadArticleImageAction(formData: FormData): Promise<UploadImageResult> {
  const auth = await requireAdminService();
  if (!auth.ok) return { ok: false, error: auth.error };

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return { ok: false, error: 'File gambar tidak ditemukan.' };
  }

  const ext = ALLOWED_IMAGE_MIME[file.type];
  if (!ext) {
    return { ok: false, error: 'Format gambar harus JPG, PNG, atau WebP.' };
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: 'Ukuran gambar maksimal 5MB.' };
  }

  const folder = new Date().toISOString().slice(0, 7);
  const safeBaseName = file.name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const fileName = `${Date.now()}-${safeBaseName || 'image'}.${ext}`;
  const objectPath = `${folder}/${fileName}`;

  const buffer = Buffer.from(await file.arrayBuffer());
  const { error } = await auth.service.storage
    .from('article-images')
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return { ok: false, error: `Gagal mengunggah gambar: ${error.message}` };
  }

  const { data } = auth.service.storage.from('article-images').getPublicUrl(objectPath);
  return { ok: true, url: data.publicUrl };
}
