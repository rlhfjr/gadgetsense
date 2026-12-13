import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import { createNextStubs } from './helpers/next-stubs.mjs';
import { createSrcLoader } from './helpers/ts-loader.mjs';

const nextStubs = createNextStubs();
const loader = createSrcLoader(nextStubs.stubs);

const sanityEnv = loader.load('sanity/env');
const sanityClient = loader.load('sanity/client');
const cms = loader.load('lib/cms');
const format = loader.load('lib/format');
const site = loader.load('lib/site');

const originalFetch = globalThis.fetch;
const savedEnv = {
  NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
  NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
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

function clearSanityEnv() {
  delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  delete process.env.NEXT_PUBLIC_SANITY_DATASET;
  delete process.env.NEXT_PUBLIC_SANITY_API_VERSION;
}

describe('sanity/env and sanity/client', () => {
  beforeEach(() => {
    clearSanityEnv();
    delete process.env.NEXT_PUBLIC_SITE_URL;
    globalThis.fetch = originalFetch;
    nextStubs.reset();
  });

  after(() => {
    globalThis.fetch = originalFetch;
    restoreEnv();
    loader.dispose();
  });

  it('validates Sanity projectId and dataset dynamically via isSanityConfigured', () => {
    assert.equal(sanityEnv.isSanityConfigured(), false);

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'your_project_id';
    assert.equal(sanityEnv.isSanityConfigured(), false);

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'bad.project/id';
    assert.equal(sanityEnv.isSanityConfigured(), false);

    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';
    assert.equal(sanityEnv.getSanityProjectId(), 'proj-123');
    assert.equal(sanityEnv.getSanityDataset(), 'production');
    assert.equal(sanityEnv.isSanityConfigured(), true);

    process.env.NEXT_PUBLIC_SANITY_DATASET = 'invalid/dataset';
    assert.equal(sanityEnv.isSanityConfigured(), false);

    process.env.NEXT_PUBLIC_SANITY_DATASET = 'staging_01';
    assert.equal(sanityEnv.isSanityConfigured(), true);
  });

  it('normalizes Sanity API version by stripping leading v/V and falling back on invalid values', () => {
    assert.equal(sanityEnv.getSanityApiVersion(), '2025-01-01');

    process.env.NEXT_PUBLIC_SANITY_API_VERSION = 'v2025-03-15';
    assert.equal(sanityEnv.getSanityApiVersion(), '2025-03-15');

    process.env.NEXT_PUBLIC_SANITY_API_VERSION = 'V2024-11-01';
    assert.equal(sanityEnv.getSanityApiVersion(), '2024-11-01');

    process.env.NEXT_PUBLIC_SANITY_API_VERSION = 'v1';
    assert.equal(sanityEnv.getSanityApiVersion(), '1');

    for (const invalid of ['latest', '2025-1-1', 'v2025/01/01', '   ']) {
      process.env.NEXT_PUBLIC_SANITY_API_VERSION = invalid;
      assert.equal(sanityEnv.getSanityApiVersion(), '2025-01-01');
    }
  });

  it('fetchSanityResult returns { ok: false } when unconfigured without calling fetch', async () => {
    let fetchCalled = false;
    globalThis.fetch = async () => {
      fetchCalled = true;
      return Response.json({ result: [] });
    };

    const res = await sanityClient.fetchSanityResult('*[]');
    assert.deepEqual(res, { ok: false });
    assert.equal(fetchCalled, false);
    assert.equal(await sanityClient.fetchSanityQuery('*[]'), null);
  });

  it('fetchSanityResult returns { ok: false } on HTTP error, invalid JSON, non-object JSON, and network error', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';
    process.env.NEXT_PUBLIC_SANITY_API_VERSION = 'v2025-06-01';

    let requestedUrl = '';
    globalThis.fetch = async (url) => {
      requestedUrl = String(url);
      return new Response('server error', { status: 500 });
    };
    assert.deepEqual(
      await sanityClient.fetchSanityResult('*[_type == "article"]', { slug: 'abc' }),
      { ok: false },
    );
    assert.match(
      requestedUrl,
      /^https:\/\/proj-123\.api\.sanity\.io\/v2025-06-01\/data\/query\/production\?/,
    );
    assert.ok(requestedUrl.includes('%24slug=%22abc%22'));

    globalThis.fetch = async () => new Response('{not json', { status: 200 });
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), { ok: false });

    globalThis.fetch = async () => Response.json(['unexpected-array']);
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), { ok: false });

    globalThis.fetch = async () => Response.json(null);
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), { ok: false });

    globalThis.fetch = async () => {
      throw new Error('network down');
    };
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), { ok: false });
  });

  it('fetchSanityResult distinguishes { ok: true, data: null } and { ok: true, data: [] }', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';

    globalThis.fetch = async () => Response.json({ result: null });
    assert.deepEqual(await sanityClient.fetchSanityResult('*[0]'), { ok: true, data: null });
    assert.equal(await sanityClient.fetchSanityQuery('*[0]'), null);

    globalThis.fetch = async () => Response.json({ result: [] });
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), { ok: true, data: [] });
    assert.deepEqual(await sanityClient.fetchSanityQuery('*[]'), []);

    globalThis.fetch = async () => Response.json({ result: [{ slug: 'ok' }] });
    assert.deepEqual(await sanityClient.fetchSanityResult('*[]'), {
      ok: true,
      data: [{ slug: 'ok' }],
    });
  });
});

describe('lib/cms', () => {
  beforeEach(() => {
    clearSanityEnv();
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

  it('falls back to demo ARTICLES only when Sanity is unconfigured or errored, never when CMS is empty', async () => {
    const fallbackAll = await cms.getAllArticles();
    assert.equal(fallbackAll.length, cms.ARTICLES.length);

    const demoSlug = cms.ARTICLES[0].slug;
    const fallbackSingle = await cms.getArticleBySlug(demoSlug);
    assert.equal(fallbackSingle?.slug, demoSlug);

    const fallbackHp = await cms.getArticlesByCategory('hp');
    assert.ok(fallbackHp.length >= 1);

    // Configured empty CMS: must NOT leak demo ARTICLES
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';
    globalThis.fetch = async (url) => {
      const target = String(url);
      if (target.includes('%5B0%5D')) {
        return Response.json({ result: null });
      }
      return Response.json({ result: [] });
    };

    assert.deepEqual(await cms.getAllArticles(), []);
    assert.equal(await cms.getArticleBySlug(demoSlug), undefined);
    assert.deepEqual(await cms.getArticlesByCategory('hp'), []);

    // Sanity HTTP error falls back to demo ARTICLES
    globalThis.fetch = async () => new Response('err', { status: 503 });
    assert.equal((await cms.getAllArticles()).length, cms.ARTICLES.length);
    assert.equal((await cms.getArticleBySlug(demoSlug))?.slug, demoSlug);
  });

  it('getArticleBySlug short-circuits placeholder/empty slugs and caps cacheTag length at 256 chars', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';
    let fetchCount = 0;
    globalThis.fetch = async () => {
      fetchCount += 1;
      return Response.json({ result: null });
    };

    assert.equal(await cms.getArticleBySlug(cms.ARTICLE_PLACEHOLDER_SLUG), undefined);
    assert.equal(await cms.getArticleBySlug('   '), undefined);
    assert.equal(fetchCount, 0);
    assert.equal(nextStubs.cacheTagCalls.length, 0);

    // Normal slug -> includes article:<slug>
    await cms.getArticleBySlug('valid-slug');
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles', 'article:valid-slug']);

    // Exact 256-char tag ('article:' is 8 chars + 248 chars = 256)
    const slug248 = 'a'.repeat(248);
    await cms.getArticleBySlug(slug248);
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles', `article:${slug248}`]);

    // >256-char tag ('article:' + 249 chars = 257) -> omits article:<slug>
    const slug249 = 'a'.repeat(249);
    await cms.getArticleBySlug(slug249);
    assert.deepEqual(nextStubs.cacheTagCalls.at(-1), ['articles']);
  });

  it('normalizes malformed Sanity articles, bodies, dates, children, and duplicate productIds safely', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';

    globalThis.fetch = async () =>
      Response.json({
        result: [
          null,
          'not-an-object',
          [],
          { slug: 'bad-cat', title: 'X', category: 'audio', articleType: 'review' },
          { slug: 'bad-type', title: 'X', category: 'hp', articleType: 'news' },
          { slug: '../bad', title: 'X', category: 'hp', articleType: 'review' },
          { slug: '__placeholder__', title: 'X', category: 'hp', articleType: 'review' },
          { slug: 'empty-title', title: '   ', category: 'hp', articleType: 'review' },
          {
            slug: '  artikel-valid-1  ',
            title: '  Judul Valid  ',
            category: 'hp',
            articleType: 'review',
            excerpt: 123,
            publishedAt: 'not-a-date',
            updatedAt: '',
            featuredProductIds: [null, ' ', 'hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56', 42],
            pros: [null, '  Bagus  ', '', 99],
            cons: 'not-an-array',
            body: [
              null,
              'bad-block',
              {
                _type: 'block',
                style: 'h2',
                children: [null, { text: 'Bagian ' }, { text: 123 }, { text: 'Satu' }],
              },
              {
                _type: 'block',
                listItem: 'bullet',
                children: [{ text: 'Poin A' }],
              },
              {
                _type: 'block',
                listItem: 'bullet',
                children: null,
              },
              {
                _type: 'specComparisonBlock',
                title: 456,
                productIds: ['hp-samsung-galaxy-a56', 'hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
              },
              {
                _type: 'affiliateButtonBlock',
                productId: '  hp-redmi-note-14 ',
                note: '  Catatan  ',
              },
              {
                _type: 'productSpotlightBlock',
                productId: '',
              },
            ],
          },
        ],
      });

    const articles = await cms.getAllArticles();
    assert.equal(articles.length, 1);

    const article = articles[0];
    assert.equal(article.slug, 'artikel-valid-1');
    assert.equal(article.title, 'Judul Valid');
    assert.equal(article.excerpt, '');
    assert.equal(article.publishedAt, '2026-12-01');
    assert.equal(article.updatedAt, '2026-12-01');
    assert.deepEqual(article.featuredProductIds, ['hp-samsung-galaxy-a56']);
    assert.deepEqual(article.pros, ['Bagus']);
    assert.deepEqual(article.cons, []);
    assert.deepEqual(article.body, [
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
  });

  it('getArticlesByCategory filters out mismatched categories returned from Sanity', async () => {
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'proj-123';
    globalThis.fetch = async () =>
      Response.json({
        result: [
          { slug: 'hp-1', title: 'HP 1', category: 'hp', articleType: 'review' },
          { slug: 'tab-1', title: 'Tab 1', category: 'tablet', articleType: 'review' },
        ],
      });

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
