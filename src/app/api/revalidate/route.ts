import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { CATEGORY_SLUGS, isGadgetCategory } from '@/data/categories';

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

  if (rawPayload === null || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return NextResponse.json({ message: 'Payload JSON harus berupa objek.' }, { status: 400 });
  }

  const payload = rawPayload as Record<string, unknown>;

  const parsedSlug = parseSlug(payload.slug);
  if (!parsedSlug.ok) {
    return NextResponse.json({ message: 'Slug tidak valid.' }, { status: 400 });
  }

  if (
    payload.category !== undefined &&
    payload.category !== null &&
    typeof payload.category !== 'string'
  ) {
    return NextResponse.json({ message: 'Kategori tidak valid.' }, { status: 400 });
  }

  const slug = parsedSlug.slug;
  const trimmedCategory =
    typeof payload.category === 'string' ? payload.category.trim() : undefined;
  const category = trimmedCategory || undefined;

  revalidateTag('articles', 'max');

  if (slug) {
    revalidateTag(`article:${slug}`, 'max');
    revalidatePath(`/artikel/${slug}`);
  } else {
    revalidatePath('/artikel/[slug]', 'page');
  }

  if (category && isGadgetCategory(category)) {
    revalidateTag(`category:${category}`, 'max');
    revalidatePath(`/kategori/${category}`);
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
    slug: slug ?? null,
    category: category ?? null,
    revalidatedAt: new Date().toISOString(),
  });
}
