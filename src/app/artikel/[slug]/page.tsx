import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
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
        className={`mx-auto w-full max-w-3xl px-4 pt-8 sm:px-6 sm:pt-12 ${
          validProductIds.length > 0 ? 'pb-28 md:pb-14' : 'pb-14'
        }`}
      >
        <nav aria-label="Breadcrumb" className="hero-fade font-mono text-xs text-[#66645E]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="transition-colors hover:text-[#111110]">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true" className="text-[#89867E]">
              /
            </li>
            <li>
              <Link
                href={`/kategori/${article.category}`}
                className="transition-colors hover:text-[#111110]"
              >
                {categoryMeta.label}
              </Link>
            </li>
            <li aria-hidden="true" className="text-[#89867E]">
              /
            </li>
            <li className="font-medium text-[#111110]">{ARTICLE_TYPE_LABEL[article.articleType]}</li>
          </ol>
        </nav>

        <header className="mt-5 border-b border-[#111110]/10 pb-8">
          <div className="hero-fade flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[article.category]}`}
            >
              {categoryMeta.label}
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-[#66645E]">
              {ARTICLE_TYPE_LABEL[article.articleType]}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold leading-[1.12] tracking-[-0.035em] text-[#111110] sm:text-4xl">
            <span style={{ animationDelay: '70ms' }} className="hero-rise">
              {article.title}
            </span>
          </h1>
          <p
            style={{ animationDelay: '150ms' }}
            className="hero-fade mt-4 text-base leading-[1.75] text-[#52504A]"
          >
            {article.excerpt}
          </p>
          <p
            style={{ animationDelay: '220ms' }}
            className="hero-fade mt-4 font-mono text-xs tabular-nums text-[#66645E]"
          >
            TERBIT <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·
            DIPERBARUI <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
          </p>
        </header>

        {article.coverImage && (
          <div
            style={{ animationDelay: '140ms' }}
            className="hero-fade relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl border border-[#111110]/10 bg-[#EAE9E4]"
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
          <section aria-label="Ringkasan produk utama" className="mt-8">
            <div className={`grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {validProductIds.map((id) => (
                <ProductVerdictCard key={id} productId={id} />
              ))}
            </div>
          </section>
        )}

        {(article.pros.length > 0 || article.cons.length > 0) && (
          <section aria-label="Kelebihan dan kekurangan" className="mt-8">
            <SpotlightCard
              className={`grid gap-6 rounded-3xl border border-[#111110]/10 bg-white p-6 ${
                article.pros.length > 0 && article.cons.length > 0 ? 'sm:grid-cols-2' : ''
              }`}
            >
              {article.pros.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#111110]">
                    <span className="flex size-5 items-center justify-center rounded-full bg-[#111110] text-[#F7F7F5]">
                      <Plus className="size-3" aria-hidden="true" />
                    </span>
                    Kelebihan
                  </h2>
                  <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#3F3D39]">
                    {article.pros.map((item, idx) => (
                      <li key={`${idx}-${item}`} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[#111110]"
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
                  <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#5C5A54]">
                    <span className="flex size-5 items-center justify-center rounded-full border border-[#111110]/15 bg-[#F1F0EC] text-[#52504A]">
                      <Minus className="size-3" aria-hidden="true" />
                    </span>
                    Kekurangan
                  </h2>
                  <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#52504A]">
                    {article.cons.map((item, idx) => (
                      <li key={`${idx}-${item}`} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-[#77746C]"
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

        <div className="mt-10">
          <PortableTextRenderer
            blocks={article.body}
            featuredProductIds={validProductIds}
          />
        </div>

        {validProductIds.length >= 2 && (
          <section aria-labelledby="spesifikasi-ringkas" className="mt-12">
            <h2
              id="spesifikasi-ringkas"
              className="text-xl font-bold tracking-[-0.025em] text-[#111110] sm:text-2xl"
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
            <SpotlightCard className="rounded-3xl border border-[#111110]/10 bg-[#F1F0EC] p-6 sm:p-7">
              <h2
                id="cek-harga-terbaru"
                className="text-xl font-bold tracking-[-0.025em] text-[#111110]"
              >
                Cek Harga &amp; Stok Terbaru
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#52504A]">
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
          <section aria-labelledby="artikel-terkait" className="mt-12 border-t border-[#111110]/10 pt-10">
            <h2
              id="artikel-terkait"
              className="text-xl font-bold tracking-[-0.025em] text-[#111110] sm:text-2xl"
            >
              Artikel Terkait
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((related) => (
                <li key={related.slug}>
                  <SpotlightCard className="card-lift group flex h-full flex-col justify-between rounded-3xl border border-[#111110]/10 bg-white p-5 hover:border-[#111110]/25">
                    <div>
                      <p className="font-mono text-xs font-medium uppercase tracking-wide text-[#66645E]">
                        {ARTICLE_TYPE_LABEL[related.articleType]} ·{' '}
                        {CATEGORIES[related.category].label}
                      </p>
                      <h3 className="mt-2.5 text-base font-bold leading-snug tracking-[-0.02em] text-[#111110]">
                        <Link
                          href={`/artikel/${related.slug}`}
                          className="transition-opacity group-hover:opacity-75"
                        >
                          {related.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52504A]">
                        {related.excerpt}
                      </p>
                    </div>
                    <div className="mt-4 flex justify-end border-t border-[#111110]/8 pt-3.5">
                      <Link
                        href={`/artikel/${related.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111110]"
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
