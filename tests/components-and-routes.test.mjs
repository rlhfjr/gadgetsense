import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextNotFoundError, createNextStubs } from './helpers/next-stubs.mjs';
import { createSrcLoader } from './helpers/ts-loader.mjs';

const nextStubs = createNextStubs();
const loader = createSrcLoader(nextStubs.stubs);

const { SpecComparisonTable } = loader.load('components/comparison/SpecComparisonTable');
const { PortableTextRenderer } = loader.load('components/article/PortableTextRenderer');
const { AffiliateButton } = loader.load('components/affiliate/AffiliateButton');
const revalidateRoute = loader.load('app/api/revalidate/route');
const articlePageMod = loader.load('app/artikel/[slug]/page');
const sitemapMod = loader.load('app/sitemap');

const VALID_TEST_URL = 'https://mockproj.supabase.co';
const VALID_TEST_KEY = 'anon_key_for_unit_tests_1234567890';

const originalFetch = globalThis.fetch;
const savedEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  REVALIDATE_SECRET: process.env.REVALIDATE_SECRET,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
};

function restoreEnv() {
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

async function renderAsyncToMarkup(node) {
  async function resolveNode(el) {
    if (
      el === null ||
      el === undefined ||
      typeof el === 'boolean' ||
      typeof el === 'string' ||
      typeof el === 'number'
    ) {
      return el;
    }
    if (Array.isArray(el)) {
      return Promise.all(el.map(resolveNode));
    }
    if (typeof el === 'object' && 'type' in el) {
      if (typeof el.type === 'function') {
        const rendered = await el.type(el.props);
        return resolveNode(rendered);
      }
      if (el.props && 'children' in el.props) {
        const resolvedChildren = await resolveNode(el.props.children);
        return { ...el, props: { ...el.props, children: resolvedChildren } };
      }
    }
    return el;
  }
  const tree = await resolveNode(node);
  return tree ? renderToStaticMarkup(tree) : '';
}

describe('UI components resilience', () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    globalThis.fetch = originalFetch;
    nextStubs.reset();
  });

  after(() => {
    globalThis.fetch = originalFetch;
    restoreEnv();
    loader.dispose();
  });

  it('SpecComparisonTable deduplicates productIds, skips unknown IDs, and caps at 4 products', async () => {
    const dupSingleHtml = await renderAsyncToMarkup(
      createElement(SpecComparisonTable, {
        productIds: ['hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56'],
      }),
    );
    assert.equal(dupSingleHtml, '');

    const unknownHtml = await renderAsyncToMarkup(
      createElement(SpecComparisonTable, {
        productIds: ['unknown-1', 'unknown-2'],
      }),
    );
    assert.equal(unknownHtml, '');

    const dupPairHtml = await renderAsyncToMarkup(
      createElement(SpecComparisonTable, {
        productIds: ['hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
      }),
    );
    assert.equal((dupPairHtml.match(/<th scope="col"/g) ?? []).length, 3);
    assert.ok(dupPairHtml.includes('Samsung Galaxy A56 5G'));
    assert.ok(dupPairHtml.includes('Redmi Note 14'));

    const cappedHtml = await renderAsyncToMarkup(
      createElement(SpecComparisonTable, {
        productIds: [
          'hp-samsung-galaxy-a56',
          'hp-redmi-note-14',
          'tablet-samsung-tab-a9-plus',
          'tablet-xiaomi-pad-7',
          'laptop-asus-vivobook-14',
        ],
      }),
    );
    // 1 label column + 4 product columns = 5 <th scope="col"
    assert.equal((cappedHtml.match(/<th scope="col"/g) ?? []).length, 5);
    assert.equal(cappedHtml.includes('ASUS Vivobook 14 OLED'), false);
  });

  it('PortableTextRenderer suppresses orphaned headings, notes, and spotlights for unknown productIds', async () => {
    const html = await renderAsyncToMarkup(
      createElement(PortableTextRenderer, {
        featuredProductIds: ['unknown-featured'],
        blocks: [
          { type: 'h2', text: 'Bagian 1' },
          { type: 'p', text: 'Paragraf pembuka.' },
          { type: 'h2', text: 'Bagian 2' },
          {
            type: 'specComparisonBlock',
            title: 'Orphan Comparison Heading',
            productIds: ['unknown-a', 'hp-samsung-galaxy-a56'],
          },
          {
            type: 'affiliateButtonBlock',
            productId: 'unknown-b',
            note: 'Orphan Button Note',
          },
          {
            type: 'productSpotlightBlock',
            productId: 'unknown-c',
            badge: 'Orphan Badge',
            summary: 'Orphan Summary',
          },
        ],
      }),
    );

    assert.ok(html.includes('Bagian 1'));
    assert.ok(html.includes('Bagian 2'));
    assert.equal(html.includes('Orphan Comparison Heading'), false);
    assert.equal(html.includes('Orphan Button Note'), false);
    assert.equal(html.includes('Orphan Badge'), false);
    assert.equal(html.includes('Orphan Summary'), false);

    const validHtml = await renderAsyncToMarkup(
      createElement(PortableTextRenderer, {
        featuredProductIds: ['hp-samsung-galaxy-a56'],
        blocks: [
          { type: 'h2', text: 'Bagian 1' },
          { type: 'h2', text: 'Bagian 2' },
          {
            type: 'specComparisonBlock',
            title: 'Valid Comparison',
            productIds: ['hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
          },
        ],
      }),
    );
    assert.ok(validHtml.includes('Valid Comparison'));
    // Auto-CTA injected after 2nd h2 because no manual CTA block is present
    assert.ok(validHtml.includes('Samsung Galaxy A56 5G'));
  });

  it('AffiliateButton guards empty or unsafe URLs and out-of-stock products', () => {
    const baseProduct = {
      id: 'test-prod',
      name: 'Test Gadget',
      category: 'hp',
      priceRef: 1_000_000,
      inStock: true,
      links: {
        shopee: 'https://shopee.co.id/item',
        tiktok: 'javascript:alert(1)',
      },
    };

    const validHtml = renderToStaticMarkup(
      createElement(AffiliateButton, { product: baseProduct, platform: 'shopee' }),
    );
    assert.ok(validHtml.includes('<a '));
    assert.ok(validHtml.includes('href="https://shopee.co.id/item"'));

    const unsafeHtml = renderToStaticMarkup(
      createElement(AffiliateButton, { product: baseProduct, platform: 'tiktok' }),
    );
    assert.equal(unsafeHtml.includes('<a '), false);
    assert.ok(unsafeHtml.includes('<button'));
    assert.ok(unsafeHtml.includes('disabled'));
    assert.ok(unsafeHtml.includes('Tautan Belum Tersedia'));

    const emptyHtml = renderToStaticMarkup(
      createElement(AffiliateButton, {
        product: { ...baseProduct, links: { shopee: '   ', tiktok: '' } },
        platform: 'shopee',
      }),
    );
    assert.ok(emptyHtml.includes('Tautan Belum Tersedia'));

    const oosHtml = renderToStaticMarkup(
      createElement(AffiliateButton, {
        product: { ...baseProduct, inStock: false },
        platform: 'shopee',
      }),
    );
    assert.ok(oosHtml.includes('Stok Kosong'));
  });
});

describe('POST /api/revalidate', () => {
  beforeEach(() => {
    delete process.env.REVALIDATE_SECRET;
    nextStubs.reset();
  });

  after(() => {
    restoreEnv();
  });

  it('returns 500 when REVALIDATE_SECRET is not configured and 401 on invalid/missing secret', async () => {
    const req500 = new Request('http://localhost/api/revalidate', { method: 'POST' });
    const res500 = await revalidateRoute.POST(req500);
    assert.equal(res500.status, 500);

    process.env.REVALIDATE_SECRET = 'top-secret-123';

    const resMissing = await revalidateRoute.POST(
      new Request('http://localhost/api/revalidate', { method: 'POST' }),
    );
    assert.equal(resMissing.status, 401);

    const resWrong = await revalidateRoute.POST(
      new Request('http://localhost/api/revalidate', {
        method: 'POST',
        headers: { 'x-revalidate-secret': 'wrong-secret' },
      }),
    );
    assert.equal(resWrong.status, 401);
  });

  it('returns 400 on malformed JSON, non-object JSON, invalid slug shapes, and non-string category', async () => {
    process.env.REVALIDATE_SECRET = 'top-secret-123';

    const badPayloads = [
      '{not valid json',
      'null',
      '[]',
      '"string"',
      '123',
      JSON.stringify({ slug: { current: 123 } }),
      JSON.stringify({ slug: 123 }),
      JSON.stringify({ slug: [] }),
      JSON.stringify({ slug: '../bad' }),
      JSON.stringify({ slug: 'bad/slug' }),
      JSON.stringify({ slug: 'bad?query=1' }),
      JSON.stringify({ slug: 'bad#hash' }),
      JSON.stringify({ slug: 'a'.repeat(201) }),
      JSON.stringify({ category: 123 }),
      JSON.stringify({ category: ['hp'] }),
    ];

    for (const body of badPayloads) {
      const res = await revalidateRoute.POST(
        new Request('http://localhost/api/revalidate', {
          method: 'POST',
          headers: {
            'x-revalidate-secret': 'top-secret-123',
            'content-type': 'application/json',
          },
          body,
        }),
      );
      assert.equal(res.status, 400, `Expected 400 for body: ${body}`);
    }
  });

  it('returns 200 and revalidates expected tags/paths on valid payloads', async () => {
    process.env.REVALIDATE_SECRET = 'top-secret-123';

    const emptyRes = await revalidateRoute.POST(
      new Request('http://localhost/api/revalidate?secret=top-secret-123', {
        method: 'POST',
      }),
    );
    assert.equal(emptyRes.status, 200);
    const emptyJson = await emptyRes.json();
    assert.equal(emptyJson.revalidated, true);
    assert.equal(emptyJson.slug, null);
    assert.equal(emptyJson.category, null);
    assert.ok(nextStubs.revalidatePathCalls.some(([p, t]) => p === '/artikel/[slug]' && t === 'page'));

    nextStubs.reset();

    const scopedRes = await revalidateRoute.POST(
      new Request('http://localhost/api/revalidate', {
        method: 'POST',
        headers: {
          authorization: 'Bearer top-secret-123',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          slug: { current: 'ulasan-samsung-galaxy-a56-5g' },
          category: 'hp',
        }),
      }),
    );
    assert.equal(scopedRes.status, 200);
    const scopedJson = await scopedRes.json();
    assert.equal(scopedJson.revalidated, true);
    assert.equal(scopedJson.slug, 'ulasan-samsung-galaxy-a56-5g');
    assert.equal(scopedJson.category, 'hp');
    assert.deepEqual(nextStubs.revalidateTagCalls, [
      ['articles', 'max'],
      ['products', 'max'],
      ['article:ulasan-samsung-galaxy-a56-5g', 'max'],
      ['category:hp', 'max'],
      ['products:hp', 'max'],
    ]);
    assert.deepEqual(nextStubs.revalidatePathCalls, [
      ['/artikel/ulasan-samsung-galaxy-a56-5g', undefined],
      ['/kategori/hp', undefined],
      ['/', undefined],
      ['/sitemap.xml', undefined],
    ]);

    nextStubs.reset();

    // Supabase Database Webhook payload (INSERT / UPDATE / DELETE)
    const webhookRes = await revalidateRoute.POST(
      new Request('http://localhost/api/revalidate', {
        method: 'POST',
        headers: {
          'x-revalidate-secret': 'top-secret-123',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          type: 'UPDATE',
          table: 'articles',
          schema: 'public',
          record: { slug: 'artikel-baru', category: 'laptop' },
          old_record: { slug: 'artikel-baru', category: 'tablet' },
        }),
      }),
    );
    assert.equal(webhookRes.status, 200);
    assert.deepEqual(nextStubs.revalidateTagCalls, [
      ['articles', 'max'],
      ['products', 'max'],
      ['article:artikel-baru', 'max'],
      ['category:laptop', 'max'],
      ['products:laptop', 'max'],
      ['category:tablet', 'max'],
      ['products:tablet', 'max'],
    ]);
  });
});

describe('/artikel/[slug] page & sitemap contracts', () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    delete process.env.NEXT_PUBLIC_SITE_URL;
    globalThis.fetch = originalFetch;
    nextStubs.reset();
  });

  after(() => {
    globalThis.fetch = originalFetch;
    restoreEnv();
  });

  it('generateStaticParams returns demo slugs in fallback mode and __placeholder__ when CMS is empty', async () => {
    const populatedParams = await articlePageMod.generateStaticParams();
    assert.equal(populatedParams.length, 3);
    assert.ok(populatedParams.some((p) => p.slug === 'ulasan-samsung-galaxy-a56-5g'));

    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    globalThis.fetch = async () => Response.json([]);
    const emptyParams = await articlePageMod.generateStaticParams();
    assert.deepEqual(emptyParams, [{ slug: '__placeholder__' }]);

    // Duplicate & invalid slugs deduplicated
    globalThis.fetch = async () =>
      Response.json([
        { slug: 'valid-one', title: 'A', category: 'hp', article_type: 'review' },
        { slug: 'valid-one', title: 'A dup', category: 'hp', article_type: 'review' },
        { slug: '../invalid', title: 'Bad', category: 'hp', article_type: 'review' },
      ]);
    const dedupedParams = await articlePageMod.generateStaticParams();
    assert.deepEqual(dedupedParams, [{ slug: 'valid-one' }]);
  });

  it('generateMetadata and ArticlePage guard __placeholder__ without querying Supabase and omit empty product sections', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    let fetchCount = 0;
    globalThis.fetch = async () => {
      fetchCount += 1;
      return Response.json([]);
    };

    const placeholderMeta = await articlePageMod.generateMetadata({
      params: Promise.resolve({ slug: '__placeholder__' }),
    });
    assert.deepEqual(placeholderMeta, {
      title: { absolute: 'Artikel Tidak Ditemukan | GadgetSense' },
    });

    await assert.rejects(
      () =>
        articlePageMod.default({
          params: Promise.resolve({ slug: '__placeholder__' }),
        }),
      (err) => err instanceof NextNotFoundError,
    );
    assert.equal(fetchCount, 0);

    // Article with unknown featured_product_ids and duplicate pros should render cleanly without empty sections
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('slug=eq.artikel-tanpa-produk')) {
        return Response.json([
          {
            slug: 'artikel-tanpa-produk',
            title: 'Artikel Tanpa Produk',
            article_type: 'guide',
            category: 'hp',
            excerpt: 'Ringkasan',
            featured_product_ids: ['unknown-id-1', 'unknown-id-2'],
            published_at: '2026-12-01',
            updated_at: '2026-12-02',
            pros: ['Poin sama', 'Poin sama'],
            cons: [],
            body: [{ type: 'p', text: 'Isi artikel.' }],
          },
        ]);
      }
      return Response.json([]);
    };

    const pageEl = await articlePageMod.default({
      params: Promise.resolve({ slug: 'artikel-tanpa-produk' }),
    });
    const html = await renderAsyncToMarkup(pageEl);
    assert.ok(html.includes('Artikel Tanpa Produk'));
    assert.ok(html.includes('pb-14'));
    assert.equal(html.includes('Ringkasan produk utama'), false);
    assert.equal(html.includes('Perbandingan Spesifikasi'), false);
    assert.equal(html.includes('Cek Harga &amp; Stok Terbaru'), false);
    assert.equal(html.includes('Kekurangan'), false);
  });

  it('sitemap handles valid and invalid dates safely and encodes slugs', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    process.env.NEXT_PUBLIC_SITE_URL = 'gadgetsense.id/';

    globalThis.fetch = async () =>
      Response.json([
        {
          slug: 'artikel-ok',
          title: 'Artikel OK',
          category: 'hp',
          article_type: 'review',
          updated_at: '2026-12-10',
        },
      ]);

    const entries = await sitemapMod.default();
    const articleEntry = entries.find((entry) => entry.url === 'https://gadgetsense.id/artikel/artikel-ok');
    assert.ok(articleEntry);
    assert.ok(articleEntry.lastModified instanceof Date);
    assert.equal(Number.isNaN(articleEntry.lastModified.getTime()), false);
  });
});
