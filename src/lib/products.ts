import { cacheTag } from 'next/cache';
import {
  AFFILIATE_PRODUCTS,
  getAffiliateProduct as getFallbackProduct,
  getProductsByCategory as getFallbackProductsByCategory,
} from '@/data/affiliates';
import { isGadgetCategory } from '@/data/categories';
import { createSupabaseServiceClient, runSupabaseQuery } from '@/lib/supabase';
import type { AffiliateProduct, GadgetCategory, GadgetSpecs } from '@/types/gadget';

export const PRODUCT_COLUMNS =
  'id, slug, name, brand, category, specs, price_ref, price_label, last_checked, in_stock, in_box_notes, links, is_active';

interface ProductRow {
  id?: unknown;
  slug?: unknown;
  name?: unknown;
  brand?: unknown;
  category?: unknown;
  specs?: unknown;
  price_ref?: unknown;
  price_label?: unknown;
  last_checked?: unknown;
  in_stock?: unknown;
  in_box_notes?: unknown;
  links?: unknown;
  is_active?: unknown;
}

export interface AdminAffiliateProduct extends AffiliateProduct {
  isActive: boolean;
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.trim() : fallback;
}

function normalizeSpecs(raw: unknown): GadgetSpecs {
  const obj =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    display: asString(obj.display, '-'),
    processor: asString(obj.processor, '-'),
    ramStorage: asString(obj.ramStorage, '-'),
    batteryCharging: asString(obj.batteryCharging, '-'),
    cameraOrPort: asString(obj.cameraOrPort, '-'),
    weight: asString(obj.weight, '-'),
  };
}

function normalizeLinks(raw: unknown): { shopee: string; tiktok: string } {
  const obj =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  return {
    shopee: asString(obj.shopee),
    tiktok: asString(obj.tiktok),
  };
}

function normalizeProductRow(raw: unknown): AdminAffiliateProduct | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }

  const row = raw as ProductRow;
  const id = asString(row.id);
  const slug = asString(row.slug);
  const name = asString(row.name);
  const brand = asString(row.brand);

  if (!id || !slug || !name || !brand || typeof row.category !== 'string' || !isGadgetCategory(row.category)) {
    return undefined;
  }

  const numericPrice = typeof row.price_ref === 'number' ? row.price_ref : Number(row.price_ref);
  const priceRef = Number.isFinite(numericPrice) && numericPrice >= 0 ? Math.round(numericPrice) : 0;
  const priceLabel = asString(row.price_label) || `Rp${priceRef.toLocaleString('id-ID')}`;
  const lastChecked = asString(row.last_checked, '2026-12-01');
  const inBoxNotes = asString(row.in_box_notes) || undefined;

  return {
    id,
    slug,
    name,
    brand,
    category: row.category,
    specs: normalizeSpecs(row.specs),
    priceRef,
    priceLabel,
    lastChecked,
    inStock: Boolean(row.in_stock),
    inBoxNotes,
    links: normalizeLinks(row.links),
    isActive: row.is_active === undefined ? true : Boolean(row.is_active),
  };
}

function normalizeProductRows(rows: unknown): AdminAffiliateProduct[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => normalizeProductRow(row))
    .filter((product): product is AdminAffiliateProduct => Boolean(product));
}

export async function getAllAffiliateProducts(): Promise<AffiliateProduct[]> {
  'use cache';
  cacheTag('products');

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('affiliate_products')
      .select(PRODUCT_COLUMNS)
      .eq('is_active', true)
      .order('price_ref', { ascending: true }),
  );

  if (!res.ok) {
    return Object.values(AFFILIATE_PRODUCTS);
  }

  return normalizeProductRows(res.data);
}

export async function getAffiliateProductById(
  productId: string,
): Promise<AffiliateProduct | undefined> {
  'use cache';
  const cleanId = productId.trim();
  if (!cleanId) return undefined;

  const productTag = `product:${cleanId}`;
  if (productTag.length <= 256) {
    cacheTag('products', productTag);
  } else {
    cacheTag('products');
  }

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('affiliate_products')
      .select(PRODUCT_COLUMNS)
      .eq('id', cleanId)
      .eq('is_active', true)
      .limit(1),
  );

  if (!res.ok) {
    return getFallbackProduct(cleanId);
  }

  return normalizeProductRows(res.data).find((product) => product.id === cleanId);
}

export async function getAffiliateProductsByCategory(
  category: GadgetCategory,
): Promise<AffiliateProduct[]> {
  'use cache';
  cacheTag('products', `products:${category}`);

  const res = await runSupabaseQuery<unknown[]>((client) =>
    client
      .from('affiliate_products')
      .select(PRODUCT_COLUMNS)
      .eq('is_active', true)
      .eq('category', category)
      .order('price_ref', { ascending: true }),
  );

  if (!res.ok) {
    return getFallbackProductsByCategory(category);
  }

  return normalizeProductRows(res.data).filter((product) => product.category === category);
}

export async function getAffiliateProductsByIds(
  productIds: readonly string[],
): Promise<AffiliateProduct[]> {
  const uniqueIds = Array.from(new Set(productIds.map((id) => id.trim()).filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const resolved = await Promise.all(uniqueIds.map((id) => getAffiliateProductById(id)));
  return resolved.filter((product): product is AffiliateProduct => Boolean(product));
}

export async function getAdminAffiliateProducts(): Promise<{
  products: AdminAffiliateProduct[];
  fromSupabase: boolean;
}> {
  const service = createSupabaseServiceClient();
  if (!service) {
    return {
      products: Object.values(AFFILIATE_PRODUCTS).map((p) => ({ ...p, isActive: true })),
      fromSupabase: false,
    };
  }

  try {
    const { data, error } = await service
      .from('affiliate_products')
      .select(PRODUCT_COLUMNS)
      .order('category', { ascending: true })
      .order('price_ref', { ascending: true });

    if (error) {
      console.warn(`Query admin produk gagal: ${error.message}`);
      return {
        products: Object.values(AFFILIATE_PRODUCTS).map((p) => ({ ...p, isActive: true })),
        fromSupabase: false,
      };
    }

    return {
      products: normalizeProductRows(data),
      fromSupabase: true,
    };
  } catch (error) {
    console.warn('Query admin produk gagal:', error);
    return {
      products: Object.values(AFFILIATE_PRODUCTS).map((p) => ({ ...p, isActive: true })),
      fromSupabase: false,
    };
  }
}
