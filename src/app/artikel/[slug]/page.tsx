import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { StickyMobileBar } from '@/components/affiliate/StickyMobileBar';
import { ArticleImage } from '@/components/article/ArticleImage';
import { PortableTextRenderer } from '@/components/article/PortableTextRenderer';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { CATEGORIES, CATEGORY_BADGE_CLASS } from '@/data/categories';
import {
  ARTICLE_PLACEHOLDER_SLUG,
  ARTICLE_TYPE_LABEL,
  getAllArticles,
  getArticleBySlug,
  getRelatedArticles,
  isValidArticleSlug,
} from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { getAffiliateProductsByIds } from '@/lib/products';
import { SITE_NAME, getSiteUrl } from '@/lib/site';

export const instant = false;

export async function generateStaticParams() {
  const articles = await getAllArticles();
  const seen = new Set<string>();
  const params: { slug: string }[] = [];

  for (const article of articles) {
    const slug = article.slug.trim();
    if (!isValidArticleSlug(slug) || seen.has(slug)) {
      continue;
    }
    seen.add(slug);
    params.push({ slug });
  }

  if (params.length === 0) {
    return [{ slug: ARTICLE_PLACEHOLDER_SLUG }];
  }

  return params;
}

export async function generateMetadata({
  params,
}: PageProps<'/artikel/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  if (slug === ARTICLE_PLACEHOLDER_SLUG) {
    return { title: { absolute: `Artikel Tidak Ditemukan | ${SITE_NAME}` } };
  }

  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: { absolute: `Artikel Tidak Ditemukan | ${SITE_NAME}` } };
  }

  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/artikel/${encodeURIComponent(article.slug)}`;
  const fullTitle = `${article.title} | ${SITE_NAME}`;

  return {
    title: { absolute: fullTitle },
    description: article.excerpt,
    alternates: { canonical: articleUrl },
    openGraph: {
      type: 'article',
      url: articleUrl,
      title: fullTitle,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      siteName: SITE_NAME,
      ...(article.coverImage
        ? { images: [{ url: article.coverImage, alt: article.title }] }
        : {}),
    },
  };
}

export default async function ArticlePage({ params }: PageProps<'/artikel/[slug]'>) {
  const { slug } = await params;
  if (slug === ARTICLE_PLACEHOLDER_SLUG) {
    notFound();
  }

  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const categoryMeta = CATEGORIES[article.category];
  const resolvedProducts = await getAffiliateProductsByIds(article.featuredProductIds);
  const validProductIds = resolvedProducts.map((product) => product.id);
  const primaryProductId = validProductIds[0];
  const relatedArticles = await getRelatedArticles(article, 2);
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/artikel/${encodeURIComponent(article.slug)}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    ...(article.coverImage ? { image: [article.coverImage] } : {}),
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    articleSection: categoryMeta.label,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    author: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: siteUrl,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <article
        className={`mx-auto w-full max-w-3xl px-4 pt-7 sm:px-6 sm:pt-12 ${
          validProductIds.length > 0 ? 'pb-28 md:pb-14' : 'pb-14'
        }`}
      >
        <nav aria-label="Breadcrumb" className="hero-fade font-mono text-xs text-slate-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="transition-colors hover:text-[#00F0FF]">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true" className="text-slate-600">
              /
            </li>
            <li>
              <Link
                href={`/kategori/${article.category}`}
                className="transition-colors hover:text-[#00F0FF]"
              >
                {categoryMeta.label}
              </Link>
            </li>
            <li aria-hidden="true" className="text-slate-600">
              /
            </li>
            <li className="text-slate-200">{ARTICLE_TYPE_LABEL[article.articleType]}</li>
          </ol>
        </nav>

        <header className="mt-5 border-b border-[#1E293B] pb-7">
          <div className="hero-fade flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[article.category]}`}
            >
              {categoryMeta.label}
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              {ARTICLE_TYPE_LABEL[article.articleType]}
            </span>
          </div>
          <h1 className="mt-4 text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-4xl">
            <span style={{ animationDelay: '70ms' }} className="hero-rise">
              {article.title}
            </span>
          </h1>
          <p
            style={{ animationDelay: '150ms' }}
            className="hero-fade mt-4 text-base leading-[1.7] text-slate-300"
          >
            {article.excerpt}
          </p>
          <p
            style={{ animationDelay: '220ms' }}
            className="hero-fade mt-4 font-mono text-xs tabular-nums text-slate-400"
          >
            TERBIT <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·
            DIPERBARUI <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
          </p>
        </header>

        {article.coverImage && (
          <div
            style={{ animationDelay: '140ms' }}
            className="hero-fade relative mt-7 aspect-[16/9] overflow-hidden rounded-2xl border border-[#1E293B] bg-[#0D1321] shadow-xl"
          >
            <ArticleImage
              src={article.coverImage}
              alt={article.title}
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {validProductIds.length > 0 && (
          <section aria-label="Ringkasan produk utama" className="mt-7">
            <div className={`grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {validProductIds.map((id) => (
                <ProductVerdictCard key={id} productId={id} />
              ))}
            </div>
          </section>
        )}

        {(article.pros.length > 0 || article.cons.length > 0) && (
          <section aria-label="Kelebihan dan kekurangan" className="mt-7">
            <SpotlightCard
              className={`grid gap-5 rounded-2xl border border-[#1E293B] bg-[#111827] p-5 sm:p-6 ${
                article.pros.length > 0 && article.cons.length > 0 ? 'sm:grid-cols-2' : ''
              }`}
            >
              {article.pros.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14]">
                    <span className="size-1.5 rounded-full bg-[#39FF14]" aria-hidden="true" />
                    Kelebihan
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                    {article.pros.map((item, idx) => (
                      <li key={`${idx}-${item}`} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1 shrink-0 rounded-full bg-[#39FF14]/80"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {article.cons.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9E00]">
                    <span className="size-1.5 rounded-full bg-[#FF9E00]" aria-hidden="true" />
                    Kekurangan
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-300">
                    {article.cons.map((item, idx) => (
                      <li key={`${idx}-${item}`} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1 shrink-0 rounded-full bg-[#FF9E00]/80"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </SpotlightCard>
          </section>
        )}

        <div className="mt-9">
          <PortableTextRenderer
            blocks={article.body}
            featuredProductIds={validProductIds}
          />
        </div>

        {validProductIds.length >= 2 && (
          <section aria-labelledby="spesifikasi-ringkas" className="mt-12">
            <h2
              id="spesifikasi-ringkas"
              className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl"
            >
              Perbandingan Spesifikasi
            </h2>
            <div className="mt-4">
              <SpecComparisonTable productIds={validProductIds} />
            </div>
          </section>
        )}

        {validProductIds.length > 0 && (
          <section aria-labelledby="cek-harga-terbaru" className="mt-12">
            <SpotlightCard className="rounded-2xl border border-[#1E293B] bg-[#131B2E] p-5 sm:p-6">
              <h2
                id="cek-harga-terbaru"
                className="text-lg font-bold tracking-[-0.02em] text-white"
              >
                Cek Harga &amp; Stok Terbaru
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                Bandingkan ketersediaan stok dan promo terbaru sebelum memutuskan membeli.
              </p>
              <div
                className={`mt-5 grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}
              >
                {validProductIds.map((id) => (
                  <ProductVerdictCard key={`bottom-${id}`} productId={id} />
                ))}
              </div>
            </SpotlightCard>
          </section>
        )}

        <DisclosureBox className="mt-10" />

        {relatedArticles.length > 0 && (
          <section aria-labelledby="artikel-terkait" className="mt-12 border-t border-[#1E293B] pt-9">
            <h2
              id="artikel-terkait"
              className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl"
            >
              Artikel Terkait
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((related) => (
                <li key={related.slug}>
                  <SpotlightCard className="card-lift group flex h-full flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-5 hover:border-[#00F0FF]/45">
                    <div>
                      <p className="font-mono text-xs font-medium uppercase tracking-wide text-slate-400">
                        {ARTICLE_TYPE_LABEL[related.articleType]} ·{' '}
                        {CATEGORIES[related.category].label}
                      </p>
                      <h3 className="mt-2 text-base font-semibold leading-snug tracking-[-0.015em] text-white">
                        <Link
                          href={`/artikel/${related.slug}`}
                          className="transition-colors group-hover:text-[#00F0FF]"
                        >
                          {related.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-300">
                        {related.excerpt}
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end border-t border-[#1E293B] pt-3">
                      <Link
                        href={`/artikel/${related.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition-colors group-hover:text-[#00F0FF]"
                      >
                        <span>Baca</span>
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </SpotlightCard>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      {primaryProductId && <StickyMobileBar productId={primaryProductId} />}
    </>
  );
}
