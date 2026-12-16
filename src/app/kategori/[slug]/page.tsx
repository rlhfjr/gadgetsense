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
    <section aria-labelledby="katalog-produk" className="mt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#1E293B] pb-3.5">
        <h2 id="katalog-produk" className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
          Daftar {CATEGORIES[category].label}
        </h2>
        <p className="font-mono text-xs tabular-nums text-slate-400">
          {filteredProducts.length} / {allProducts.length} PRODUK
        </p>
      </div>

      <nav aria-label="Filter rentang harga" className="mt-4 flex flex-wrap gap-2">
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
              className={`inline-flex min-h-9 items-center rounded-full border px-3.5 font-mono text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                isActive
                  ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                  : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {range.label}
            </Link>
          );
        })}
      </nav>

      {allProducts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-center">
          <p className="text-sm text-slate-300">
            Belum ada produk {CATEGORIES[category].label} di katalog saat ini.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-center">
          <p className="text-sm text-slate-300">
            Belum ada produk {CATEGORIES[category].label} di rentang harga ini.
          </p>
          <Link
            href={`/kategori/${category}`}
            className="mt-3 inline-flex font-mono text-xs font-semibold text-[#00F0FF] underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            Tampilkan semua harga
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => (
              <Reveal key={product.id} delay={Math.min(index, 5) * 70}>
                <ProductVerdictCard productId={product.id} className="h-full" />
              </Reveal>
            ))}
          </div>

          {filteredProducts.length >= 2 && (
            <Reveal delay={80} className="mt-10">
              <h3 className="mb-3.5 text-base font-bold tracking-[-0.015em] text-white sm:text-lg">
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <SpotlightCard className="hero-fade rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-8">
          <span
            className={`inline-block rounded border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
          >
            Kategori · {meta.label}
          </span>
          <h1 className="mt-3.5 text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            <span className="hero-rise">{meta.title}</span>
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {meta.description}
          </p>
        </SpotlightCard>
      </header>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-sm text-slate-400">
            Memuat daftar produk...
          </div>
        }
      >
        <CategoryProductSection category={slug} searchParams={searchParams} />
      </Suspense>

      {articles.length > 0 && (
        <section
          aria-labelledby="artikel-kategori"
          className="mt-14 border-t border-[#1E293B] pt-10"
        >
          <Reveal>
            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="artikel-kategori"
                className="text-lg font-bold tracking-[-0.02em] text-white sm:text-xl"
              >
                Ulasan &amp; Perbandingan {meta.label}
              </h2>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {articles.length} ARTIKEL
              </span>
            </div>
          </Reveal>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {articles.map((article, index) => (
              <RevealListItem key={article.slug} delay={Math.min(index, 5) * 70}>
                <SpotlightCard className="card-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827] hover:border-[#00F0FF]/45">
                  {article.coverImage && (
                    <Link
                      href={`/artikel/${article.slug}`}
                      className="relative block aspect-[16/9] w-full overflow-hidden border-b border-[#1E293B] bg-[#0D1321]"
                    >
                      <ArticleImage
                        src={article.coverImage}
                        alt={article.title}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="card-media-zoom"
                      />
                    </Link>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <p className="font-mono text-xs uppercase tracking-wide text-slate-400">
                      {ARTICLE_TYPE_LABEL[article.articleType]} ·{' '}
                      <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                    </p>
                    <h3 className="mt-2 text-base font-semibold leading-snug tracking-[-0.015em] text-white">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="transition-colors group-hover:text-[#00F0FF]"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">
                      {article.excerpt}
                    </p>
                    <div className="mt-4 flex justify-end border-t border-[#1E293B] pt-3">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition-colors group-hover:text-[#00F0FF]"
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
