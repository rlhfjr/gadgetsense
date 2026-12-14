import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { StickyMobileBar } from '@/components/affiliate/StickyMobileBar';
import { ArticleImage } from '@/components/article/ArticleImage';
import { PortableTextRenderer } from '@/components/article/PortableTextRenderer';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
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
        className={`mx-auto w-full max-w-3xl px-4 pt-6 sm:pt-10 ${
          validProductIds.length > 0 ? 'pb-28 md:pb-14' : 'pb-14'
        }`}
      >
        <nav aria-label="Breadcrumb" className="font-mono text-xs text-slate-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-[#00F0FF]">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/kategori/${article.category}`} className="hover:text-[#00F0FF]">
                {categoryMeta.label}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-slate-200">{ARTICLE_TYPE_LABEL[article.articleType]}</li>
          </ol>
        </nav>

        <header className="mt-4 border-b border-[#1E293B] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[article.category]}`}
            >
              {categoryMeta.label}
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
              {ARTICLE_TYPE_LABEL[article.articleType]}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-300">{article.excerpt}</p>
          <p className="mt-3 font-mono text-xs tabular-nums text-slate-400">
            TERBIT <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·
            DIPERBARUI <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
          </p>
        </header>

        {article.coverImage && (
          <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-xl border border-[#1E293B] bg-[#0D1321]">
            <ArticleImage
              src={article.coverImage}
              alt={article.title}
              sizes="(max-width: 768px) 100vw, 768px"
              priority
            />
          </div>
        )}

        {validProductIds.length > 0 && (
          <section aria-label="Ringkasan produk utama" className="mt-6">
            <div className={`grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {validProductIds.map((id) => (
                <ProductVerdictCard key={id} productId={id} />
              ))}
            </div>
          </section>
        )}

        {(article.pros.length > 0 || article.cons.length > 0) && (
          <section
            aria-label="Kelebihan dan kekurangan"
            className={`mt-6 grid gap-4 rounded-xl border border-[#1E293B] bg-[#111827] p-4 sm:p-5 ${
              article.pros.length > 0 && article.cons.length > 0 ? 'sm:grid-cols-2' : ''
            }`}
          >
            {article.pros.length > 0 && (
              <div>
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14]">
                  Kelebihan
                </h2>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm text-slate-300">
                  {article.pros.map((item, idx) => (
                    <li key={`${idx}-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {article.cons.length > 0 && (
              <div>
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9E00]">
                  Kekurangan
                </h2>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-sm text-slate-300">
                  {article.cons.map((item, idx) => (
                    <li key={`${idx}-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <div className="mt-8">
          <PortableTextRenderer
            blocks={article.body}
            featuredProductIds={validProductIds}
          />
        </div>

        {validProductIds.length >= 2 && (
          <section aria-labelledby="spesifikasi-ringkas" className="mt-10">
            <h2 id="spesifikasi-ringkas" className="text-lg font-semibold text-white">
              Perbandingan Spesifikasi
            </h2>
            <div className="mt-3">
              <SpecComparisonTable productIds={validProductIds} />
            </div>
          </section>
        )}

        {validProductIds.length > 0 && (
          <section
            aria-labelledby="cek-harga-terbaru"
            className="mt-10 rounded-xl border border-[#1E293B] bg-[#131B2E] p-4 sm:p-5"
          >
            <h2 id="cek-harga-terbaru" className="text-lg font-semibold text-white">
              Cek Harga &amp; Stok Terbaru
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Bandingkan ketersediaan stok dan promo terbaru sebelum memutuskan membeli.
            </p>
            <div className={`mt-4 grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {validProductIds.map((id) => (
                <ProductVerdictCard key={`bottom-${id}`} productId={id} />
              ))}
            </div>
          </section>
        )}

        <DisclosureBox className="mt-8" />

        {relatedArticles.length > 0 && (
          <section aria-labelledby="artikel-terkait" className="mt-10 border-t border-[#1E293B] pt-8">
            <h2 id="artikel-terkait" className="text-lg font-semibold text-white">
              Artikel Terkait
            </h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {relatedArticles.map((related) => (
                <li
                  key={related.slug}
                  className="group rounded-xl border border-[#1E293B] bg-[#111827] p-4 transition-colors hover:border-[#00F0FF]/50"
                >
                  <p className="font-mono text-xs font-medium uppercase tracking-wide text-slate-400">
                    {ARTICLE_TYPE_LABEL[related.articleType]} · {CATEGORIES[related.category].label}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold leading-snug text-white">
                    <Link
                      href={`/artikel/${related.slug}`}
                      className="transition-colors group-hover:text-[#00F0FF]"
                    >
                      {related.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-300">{related.excerpt}</p>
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
