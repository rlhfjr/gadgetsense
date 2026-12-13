import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { CATEGORY_SLUGS, isGadgetCategory } from '@/data/categories';
import type { GadgetCategory } from '@/types/gadget';

const VALID_REVALIDATE_SLUG_REGEX = /^[a-z0-9][a-z0-9-_]{0,199}$/i;

function secretsMatch(provided: string, expected: string): boolean {
  const providedDigest = createHash('sha256').update(provided).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

function extractSecret(request: Request): string | null {
  const headerSecret = request.headers.get('x-revalidate-secret');
  if (headerSecret) return headerSecret;

  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice('Bearer '.length).trim();
  }

  const url = new URL(request.url);
  return url.searchParams.get('secret');
}

function parseSlug(
  rawSlug: unknown,
): { ok: true; slug: string | undefined } | { ok: false } {
  if (rawSlug === undefined || rawSlug === null) {
    return { ok: true, slug: undefined };
  }

  let rawString: string;
  if (typeof rawSlug === 'string') {
    rawString = rawSlug;
  } else if (typeof rawSlug === 'object' && !Array.isArray(rawSlug)) {
    const current = (rawSlug as Record<string, unknown>).current;
    if (current === undefined || current === null) {
      return { ok: true, slug: undefined };
    }
    if (typeof current !== 'string') {
      return { ok: false };
    }
    rawString = current;
  } else {
    return { ok: false };
  }

  const trimmed = rawString.trim();
  if (!trimmed) {
    return { ok: true, slug: undefined };
  }

  if (!VALID_REVALIDATE_SLUG_REGEX.test(trimmed)) {
    return { ok: false };
  }

  return { ok: true, slug: trimmed };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function extractTargetsFromRecords(
  payload: Record<string, unknown>,
  directSlug: string | undefined,
  directCategory: string | undefined,
): { slugs: string[]; categories: GadgetCategory[] } {
  const slugs = new Set<string>();
  const categories = new Set<GadgetCategory>();

  if (directSlug) slugs.add(directSlug);
  if (directCategory && isGadgetCategory(directCategory)) categories.add(directCategory);

  for (const key of ['record', 'old_record'] as const) {
    const record = payload[key];
    if (!isPlainObject(record)) continue;

    const parsedRecordSlug = parseSlug(record.slug);
    if (parsedRecordSlug.ok && parsedRecordSlug.slug) {
      slugs.add(parsedRecordSlug.slug);
    }

    if (typeof record.category === 'string') {
      const cat = record.category.trim();
      if (isGadgetCategory(cat)) {
        categories.add(cat);
      }
    }
  }

  return {
    slugs: Array.from(slugs),
    categories: Array.from(categories),
  };
}

export async function POST(request: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json(
      { message: 'REVALIDATE_SECRET belum dikonfigurasi.' },
      { status: 500 },
    );
  }

  const providedSecret = extractSecret(request);
  if (!providedSecret || !secretsMatch(providedSecret, configuredSecret)) {
    return NextResponse.json({ message: 'Token revalidasi tidak valid.' }, { status: 401 });
  }

  let rawPayload: unknown = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      rawPayload = JSON.parse(text);
    }
  } catch {
    return NextResponse.json({ message: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  if (!isPlainObject(rawPayload)) {
    return NextResponse.json({ message: 'Payload JSON harus berupa objek.' }, { status: 400 });
  }

  const parsedSlug = parseSlug(rawPayload.slug);
  if (!parsedSlug.ok) {
    return NextResponse.json({ message: 'Slug tidak valid.' }, { status: 400 });
  }

  if (
    rawPayload.category !== undefined &&
    rawPayload.category !== null &&
    typeof rawPayload.category !== 'string'
  ) {
    return NextResponse.json({ message: 'Kategori tidak valid.' }, { status: 400 });
  }

  const directSlug = parsedSlug.slug;
  const directCategory =
    typeof rawPayload.category === 'string'
      ? rawPayload.category.trim() || undefined
      : undefined;

  const { slugs, categories } = extractTargetsFromRecords(
    rawPayload,
    directSlug,
    directCategory,
  );

  revalidateTag('articles', 'max');

  if (slugs.length > 0) {
    for (const slug of slugs) {
      revalidateTag(`article:${slug}`, 'max');
      revalidatePath(`/artikel/${slug}`);
    }
  } else {
    revalidatePath('/artikel/[slug]', 'page');
  }

  if (categories.length > 0) {
    for (const category of categories) {
      revalidateTag(`category:${category}`, 'max');
      revalidatePath(`/kategori/${category}`);
    }
  } else {
    for (const catSlug of CATEGORY_SLUGS) {
      revalidateTag(`category:${catSlug}`, 'max');
      revalidatePath(`/kategori/${catSlug}`);
    }
  }

  revalidatePath('/');
  revalidatePath('/sitemap.xml');

  return NextResponse.json({
    revalidated: true,
    slug: slugs[0] ?? null,
    category: categories[0] ?? directCategory ?? null,
    revalidatedAt: new Date().toISOString(),
  });
}
