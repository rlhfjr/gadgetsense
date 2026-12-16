import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { Reveal, RevealListItem } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import {
  CATEGORIES,
  CATEGORY_BADGE_CLASS,
  CATEGORY_SLUGS,
  isGadgetCategory,
} from '@/data/categories';
import {
  PRICE_RANGE_PARAM,
  PRICE_RANGES,
  isInPriceRange,
  parsePriceRange,
} from '@/data/price-ranges';
import { ARTICLE_TYPE_LABEL, getArticlesByCategory } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { getAffiliateProductsByCategory } from '@/lib/products';
import type { GadgetCategory } from '@/types/gadget';

export async function generateStaticParams() {
  return CATEGORY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/kategori/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  if (!isGadgetCategory(slug)) return { title: 'Kategori tidak ditemukan' };

  return {
    title: CATEGORIES[slug].title,
    description: CATEGORIES[slug].description,
  };
}

async function CategoryProductSection({
  category,
  searchParams,
}: {
  category: GadgetCategory;
  searchParams: PageProps<'/kategori/[slug]'>['searchParams'];
}) {
  const resolvedParams = await searchParams;
  const activeRange = parsePriceRange(resolvedParams[PRICE_RANGE_PARAM]);
  const allProducts = await getAffiliateProductsByCategory(category);
  const filteredProducts = allProducts.filter((product) =>
    isInPriceRange(product.priceRef, activeRange),
  );

  return (
    <section aria-labelledby="katalog-produk" className="mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#111110]/10 pb-3.5">
        <h2
          id="katalog-produk"
          className="text-xl font-bold tracking-[-0.025em] text-[#111110] sm:text-2xl"
        >
          Daftar {CATEGORIES[category].label}
        </h2>
        <p className="font-mono text-xs tabular-nums text-[#66645E]">
          {filteredProducts.length} / {allProducts.length} PRODUK
        </p>
      </div>

      <nav aria-label="Filter rentang harga" className="mt-5 flex flex-wrap gap-2">
        {PRICE_RANGES.map((range) => {
          const isActive = range.id === activeRange;
          const href =
            range.id === 'all'
              ? `/kategori/${category}`
              : `/kategori/${category}?${PRICE_RANGE_PARAM}=${range.id}`;

          return (
            <Link
              key={range.id}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex min-h-9 items-center rounded-full border px-4 font-mono text-xs font-semibold transition-colors duration-200 ${
                isActive
                  ? 'border-[#111110] bg-[#111110] text-[#F7F7F5]'
                  : 'border-[#111110]/12 bg-white text-[#52504A] hover:border-[#111110]/35 hover:text-[#111110]'
              }`}
            >
              {range.label}
            </Link>
          );
        })}
      </nav>

      {allProducts.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#111110]/10 bg-white p-7 text-center">
          <p className="text-sm text-[#52504A]">
            Belum ada produk {CATEGORIES[category].label} di katalog saat ini.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-[#111110]/10 bg-white p-7 text-center">
          <p className="text-sm text-[#52504A]">
            Belum ada produk {CATEGORIES[category].label} di rentang harga ini.
          </p>
          <Link
            href={`/kategori/${category}`}
            className="mt-3 inline-flex font-mono text-xs font-semibold text-[#111110] underline underline-offset-4 transition-opacity hover:opacity-75"
          >
            Tampilkan semua harga
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index, 5) * 70}>
                <ProductVerdictCard productId={product.id} className="h-full" />
              </Reveal>
            ))}
          </div>

          {filteredProducts.length >= 2 && (
            <Reveal delay={80} className="mt-12">
              <h3 className="mb-4 text-lg font-bold tracking-[-0.02em] text-[#111110] sm:text-xl">
                Bandingkan {CATEGORIES[category].label} Terpilih
              </h3>
              <SpecComparisonTable productIds={filteredProducts.map((p) => p.id)} />
            </Reveal>
          )}
        </>
      )}
    </section>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<'/kategori/[slug]'>) {
  const { slug } = await params;
  if (!isGadgetCategory(slug)) notFound();

  const meta = CATEGORIES[slug];
  const articles = await getArticlesByCategory(slug);

  return (
    <main className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <header>
        <SpotlightCard className="hero-fade rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-9">
          <span
            className={`inline-block rounded-full border px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
          >
            Kategori · {meta.label}
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-4xl">
            <span className="hero-rise">{meta.title}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52504A] sm:text-base">
            {meta.description}
          </p>
        </SpotlightCard>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 rounded-3xl border border-[#111110]/10 bg-white p-6 text-sm text-[#66645E]">
            Memuat daftar produk...
          </div>
        }
      >
        <CategoryProductSection category={slug} searchParams={searchParams} />
      </Suspense>

      {articles.length > 0 && (
        <section
          aria-labelledby="artikel-kategori"
          className="mt-14 border-t border-[#111110]/10 pt-10"
        >
          <Reveal>
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="artikel-kategori"
                className="text-xl font-bold tracking-[-0.025em] text-[#111110] sm:text-2xl"
              >
                Ulasan &amp; Perbandingan {meta.label}
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#66645E]">
                {articles.length} ARTIKEL
              </span>
            </div>
          </Reveal>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {articles.map((article, index) => (
              <RevealListItem key={article.slug} delay={Math.min(index, 5) * 70}>
                <SpotlightCard className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-[#111110]/10 bg-white hover:border-[#111110]/25">
                  {article.coverImage && (
                    <Link
                      href={`/artikel/${article.slug}`}
                      className="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#111110]/8 bg-[#EAE9E4]"
                    >
                      <ArticleImage
                        src={article.coverImage}
                        alt={article.title}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="card-media-zoom"
                      />
                    </Link>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono text-xs tabular-nums uppercase tracking-wide text-[#66645E]">
                      {ARTICLE_TYPE_LABEL[article.articleType]} ·{' '}
                      <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                    </p>
                    <h3 className="mt-2.5 text-lg font-bold leading-snug tracking-[-0.02em] text-[#111110]">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="transition-opacity group-hover:opacity-75"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#52504A]">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 flex justify-end border-t border-[#111110]/8 pt-3.5">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111110]"
                      >
                        <span>Baca</span>
                        <ArrowUpRight
                          className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </SpotlightCard>
              </RevealListItem>
            ))}
          </ul>
        </section>
      )}

      <Reveal delay={60}>
        <DisclosureBox className="mt-12" />
      </Reveal>
    </main>
  );
}
