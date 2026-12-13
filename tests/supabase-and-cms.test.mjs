import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import { createNextStubs } from './helpers/next-stubs.mjs';
import { createSrcLoader } from './helpers/ts-loader.mjs';

const nextStubs = createNextStubs();
const loader = createSrcLoader(nextStubs.stubs);

const supabaseLib = loader.load('lib/supabase');
const cms = loader.load('lib/cms');
const format = loader.load('lib/format');
const site = loader.load('lib/site');

const originalFetch = globalThis.fetch;
const savedEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
};

const VALID_TEST_URL = 'https://mockproj.supabase.co';
const VALID_TEST_KEY = 'anon_key_for_unit_tests_1234567890';

function restoreEnv() {
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

function clearSupabaseEnv() {
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

describe('lib/supabase', () => {
  beforeEach(() => {
    clearSupabaseEnv();
    delete process.env.NEXT_PUBLIC_SITE_URL;
    globalThis.fetch = originalFetch;
    nextStubs.reset();
  });

  after(() => {
    globalThis.fetch = originalFetch;
    restoreEnv();
    loader.dispose();
  });

  it('validates NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY dynamically', () => {
    assert.equal(supabaseLib.isSupabaseConfigured(), false);
    assert.equal(supabaseLib.createSupabaseReadClient(), null);

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://your-project.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    assert.equal(supabaseLib.isSupabaseConfigured(), false);

    process.env.NEXT_PUBLIC_SUPABASE_URL = 'not-a-url';
    assert.equal(supabaseLib.isSupabaseConfigured(), false);

    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'short';
    assert.equal(supabaseLib.isSupabaseConfigured(), false);

    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    assert.equal(supabaseLib.isSupabaseConfigured(), true);
    assert.notEqual(supabaseLib.createSupabaseReadClient(), null);
  });

  it('runSupabaseQuery returns { ok: false } when unconfigured without calling fetch', async () => {
    let fetchCalled = false;
    globalThis.fetch = async () => {
      fetchCalled = true;
      return Response.json([]);
    };

    const res = await supabaseLib.runSupabaseQuery((client) => client.from('articles').select('*'));
    assert.deepEqual(res, { ok: false });
    assert.equal(fetchCalled, false);
  });

  it('runSupabaseQuery returns { ok: false } on PostgREST/network error and { ok: true } on success', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;

    globalThis.fetch = async () => new Response(JSON.stringify({ message: 'err' }), { status: 500 });
    assert.deepEqual(
      await supabaseLib.runSupabaseQuery((client) => client.from('articles').select('*')),
      { ok: false },
    );

    globalThis.fetch = async () => {
      throw new Error('network down');
    };
    assert.deepEqual(
      await supabaseLib.runSupabaseQuery((client) => client.from('articles').select('*')),
      { ok: false },
    );

    globalThis.fetch = async () => Response.json([]);
    assert.deepEqual(
      await supabaseLib.runSupabaseQuery((client) => client.from('articles').select('*')),
      { ok: true, data: [] },
    );
  });
});

describe('lib/cms', () => {
  beforeEach(() => {
    clearSupabaseEnv();
    globalThis.fetch = originalFetch;
    nextStubs.reset();
  });

  after(() => {
    globalThis.fetch = originalFetch;
    restoreEnv();
  });

  it('isValidArticleSlug validates slug format, length, and reserved placeholder', () => {
    assert.equal(cms.ARTICLE_PLACEHOLDER_SLUG, '__placeholder__');
    assert.equal(cms.isValidArticleSlug('ulasan-samsung-galaxy-a56-5g'), true);
    assert.equal(cms.isValidArticleSlug('a'.repeat(200)), true);

    for (const bad of [
      '',
      '   ',
      '__placeholder__',
      'a'.repeat(201),
      'a/b',
      'a?b=1',
      'a#frag',
      '../escape',
      'a..b',
      'with space',
      'with\tnewline',
    ]) {
      assert.equal(cms.isValidArticleSlug(bad), false, `Expected invalid slug: ${bad}`);
    }
  });

  it('falls back to demo ARTICLES only when Supabase is unconfigured or errored, never when DB is empty', async () => {
    const fallbackAll = await cms.getAllArticles();
    assert.equal(fallbackAll.length, cms.ARTICLES.length);

    const demoSlug = cms.ARTICLES[0].slug;
    const fallbackSingle = await cms.getArticleBySlug(demoSlug);
    assert.equal(fallbackSingle?.slug, demoSlug);

    const fallbackHp = await cms.getArticlesByCategory('hp');
    assert.ok(fallbackHp.length >= 1);

    // Configured empty DB: must NOT leak demo ARTICLES
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    globalThis.fetch = async () => Response.json([]);

    assert.deepEqual(await cms.getAllArticles(), []);
    assert.equal(await cms.getArticleBySlug(demoSlug), undefined);
    assert.deepEqual(await cms.getArticlesByCategory('hp'), []);

    // Supabase HTTP error falls back to demo ARTICLES
    globalThis.fetch = async () => new Response('err', { status: 503 });
    assert.equal((await cms.getAllArticles()).length, cms.ARTICLES.length);
    assert.equal((await cms.getArticleBySlug(demoSlug))?.slug, demoSlug);
  });

  it('getArticleBySlug short-circuits placeholder/empty slugs and caps cacheTag length at 256 chars', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    let fetchCount = 0;
    globalThis.fetch = async () => {
      fetchCount += 1;
      return Response.json([]);
    };

    assert.equal(await cms.getArticleBySlug(cms.ARTICLE_PLACEHOLDER_SLUG), undefined);
    assert.equal(await cms.getArticleBySlug('   '), undefined);
    assert.equal(fetchCount, 0);
    assert.equal(nextStubs.cacheTagCalls.length, 0);

    await cms.getArticleBySlug('valid-slug');
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles', 'article:valid-slug']);

    const slug248 = 'a'.repeat(248);
    await cms.getArticleBySlug(slug248);
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles', `article:${slug248}`]);

    const slug249 = 'a'.repeat(249);
    await cms.getArticleBySlug(slug249);
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles']);
  });

  it('normalizes Supabase rows (JSON blocks and markdown-like text) safely', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;

    globalThis.fetch = async () =>
      Response.json([
        null,
        { slug: 'bad-cat', title: 'X', category: 'audio', article_type: 'review' },
        { slug: 'bad-type', title: 'X', category: 'hp', article_type: 'news' },
        { slug: '../bad', title: 'X', category: 'hp', article_type: 'review' },
        { slug: '__placeholder__', title: 'X', category: 'hp', article_type: 'review' },
        {
          slug: '  artikel-valid-1  ',
          title: '  Judul Valid  ',
          category: 'hp',
          article_type: 'review',
          excerpt: 123,
          published_at: 'not-a-date',
          updated_at: '',
          featured_product_ids: [null, ' ', 'hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56', 42],
          pros: [null, '  Bagus  ', '', 99],
          cons: 'not-an-array',
          body: [
            null,
            { type: 'h2', text: 'Bagian Satu' },
            { type: 'ul', items: ['Poin A', '', 123] },
            {
              type: 'specComparisonBlock',
              title: 456,
              productIds: ['hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
            },
            {
              type: 'affiliateButtonBlock',
              productId: '  hp-redmi-note-14 ',
              note: '  Catatan  ',
            },
            { type: 'productSpotlightBlock', productId: '' },
          ],
        },
        {
          slug: 'artikel-teks-2',
          title: 'Artikel Teks',
          category: 'tablet',
          article_type: 'guide',
          body: '## Bagian Awal\n\nParagraf pembuka.\n\n- Poin 1\n- Poin 2\n\n### Subbagian',
        },
      ]);

    const articles = await cms.getAllArticles();
    assert.equal(articles.length, 2);

    const first = articles[0];
    assert.equal(first.slug, 'artikel-valid-1');
    assert.equal(first.title, 'Judul Valid');
    assert.equal(first.excerpt, '');
    assert.equal(first.publishedAt, '2026-12-01');
    assert.equal(first.updatedAt, '2026-12-01');
    assert.deepEqual(first.featuredProductIds, ['hp-samsung-galaxy-a56']);
    assert.deepEqual(first.pros, ['Bagus']);
    assert.deepEqual(first.cons, []);
    assert.deepEqual(first.body, [
      { type: 'h2', text: 'Bagian Satu' },
      { type: 'ul', items: ['Poin A'] },
      {
        type: 'specComparisonBlock',
        title: undefined,
        productIds: ['hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
      },
      {
        type: 'affiliateButtonBlock',
        productId: 'hp-redmi-note-14',
        note: 'Catatan',
      },
    ]);

    const second = articles[1];
    assert.deepEqual(second.body, [
      { type: 'h2', text: 'Bagian Awal' },
      { type: 'p', text: 'Paragraf pembuka.' },
      { type: 'ul', items: ['Poin 1', 'Poin 2'] },
      { type: 'h3', text: 'Subbagian' },
    ]);

    const parsedShortcodes = cms.parseTextBody(
      [
        '## Bagian Satu',
        '',
        '![Foto Produk](https://vllapkmwkmxqxoqdrgbe.supabase.co/storage/v1/object/public/article-images/a.webp)',
        '',
        '![XSS](javascript:alert(1))',
        '',
        '{{product:hp-samsung-galaxy-a56}}',
        '',
        '{{button:Beli Sekarang|https://shopee.co.id/|primary}}',
        '',
        '{{button:Lihat Detail|/kategori/hp|outline}}',
      ].join('\n'),
    );
    assert.deepEqual(parsedShortcodes, [
      { type: 'h2', text: 'Bagian Satu' },
      {
        type: 'image',
        url: 'https://vllapkmwkmxqxoqdrgbe.supabase.co/storage/v1/object/public/article-images/a.webp',
        alt: 'Foto Produk',
      },
      { type: 'affiliateButtonBlock', productId: 'hp-samsung-galaxy-a56' },
      {
        type: 'customButton',
        label: 'Beli Sekarang',
        url: 'https://shopee.co.id/',
        style: 'primary',
      },
      {
        type: 'customButton',
        label: 'Lihat Detail',
        url: '/kategori/hp',
        style: 'outline',
      },
    ]);
  });

  it('getArticlesByCategory filters out mismatched categories returned from Supabase', async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = VALID_TEST_URL;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = VALID_TEST_KEY;
    globalThis.fetch = async () =>
      Response.json([
        { slug: 'hp-1', title: 'HP 1', category: 'hp', article_type: 'review' },
        { slug: 'tab-1', title: 'Tab 1', category: 'tablet', article_type: 'review' },
      ]);

    const hpArticles = await cms.getArticlesByCategory('hp');
    assert.equal(hpArticles.length, 1);
    assert.equal(hpArticles[0].slug, 'hp-1');
  });
});

describe('lib/format and lib/site', () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
  });

  after(() => {
    restoreEnv();
  });

  it('formatDate formats valid ISO dates and never throws RangeError on invalid/empty inputs', () => {
    assert.match(format.formatDate('2026-12-10'), /10.*2026/);
    assert.equal(format.formatDate(''), '-');
    assert.equal(format.formatDate('invalid-date'), 'invalid-date');
    assert.equal(format.formatDate('2026-99-99'), '2026-99-99');
  });

  it('getSiteUrl normalizes bare domains, strips trailing slashes, and rejects invalid/unsafe URLs', () => {
    assert.equal(site.getSiteUrl(), 'https://gadgetsense.id');

    process.env.NEXT_PUBLIC_SITE_URL = 'gadgetsense.id';
    assert.equal(site.getSiteUrl(), 'https://gadgetsense.id');

    process.env.NEXT_PUBLIC_SITE_URL = 'https://example.com///';
    assert.equal(site.getSiteUrl(), 'https://example.com');

    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000/';
    assert.equal(site.getSiteUrl(), 'http://localhost:3000');

    for (const invalid of [
      '   ',
      'javascript:alert(1)',
      'ftp://files.gadgetsense.id',
      'http://',
      'not a valid url',
    ]) {
      process.env.NEXT_PUBLIC_SITE_URL = invalid;
      assert.equal(site.getSiteUrl(), 'https://gadgetsense.id');
    }
  });
});
