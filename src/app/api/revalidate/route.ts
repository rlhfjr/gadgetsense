import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { CATEGORY_SLUGS, isGadgetCategory } from '@/data/categories';

interface SanityWebhookPayload {
  _type?: string;
  slug?: string | { current?: string };
  category?: string;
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

function extractSlug(payload: SanityWebhookPayload): string | undefined {
  if (typeof payload.slug === 'string' && payload.slug.trim()) {
    return payload.slug.trim();
  }
  if (payload.slug && typeof payload.slug === 'object' && payload.slug.current?.trim()) {
    return payload.slug.current.trim();
  }
  return undefined;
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
  if (!providedSecret || providedSecret !== configuredSecret) {
    return NextResponse.json({ message: 'Token revalidasi tidak valid.' }, { status: 401 });
  }

  let payload: SanityWebhookPayload = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      payload = JSON.parse(text) as SanityWebhookPayload;
    }
  } catch {
    return NextResponse.json({ message: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const slug = extractSlug(payload);
  const category = payload.category?.trim();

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
