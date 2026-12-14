import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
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
    <section aria-labelledby="katalog-produk" className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="katalog-produk" className="text-lg font-semibold text-white">
          Daftar {CATEGORIES[category].label}
        </h2>
        <p className="font-mono text-xs tabular-nums text-slate-400">
          {filteredProducts.length} / {allProducts.length} PRODUK
        </p>
      </div>

      <nav aria-label="Filter rentang harga" className="mt-3 flex flex-wrap gap-2">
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
              className={`inline-flex min-h-9 items-center rounded-md border px-3 font-mono text-xs font-semibold transition-colors ${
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
        <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-center">
          <p className="text-sm text-slate-300">
            Belum ada produk {CATEGORIES[category].label} di katalog saat ini.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-center">
          <p className="text-sm text-slate-300">
            Belum ada produk {CATEGORIES[category].label} di rentang harga ini.
          </p>
          <Link
            href={`/kategori/${category}`}
            className="mt-3 inline-flex font-mono text-xs font-semibold text-[#00F0FF] underline underline-offset-4"
          >
            Tampilkan semua harga
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductVerdictCard key={product.id} productId={product.id} />
            ))}
          </div>

          {filteredProducts.length >= 2 && (
            <div className="mt-8">
              <h3 className="mb-3 text-base font-semibold text-white">
                Bandingkan {CATEGORIES[category].label} Terpilih
              </h3>
              <SpecComparisonTable productIds={filteredProducts.map((p) => p.id)} />
            </div>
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
      <header className="rounded-xl border border-[#1E293B] bg-[#111827] p-5 sm:p-6">
        <span
          className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
        >
          Kategori · {meta.label}
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-2 text-sm text-slate-300 sm:text-base">{meta.description}</p>
      </header>

      <Suspense
        fallback={
          <div className="mt-6 rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-sm text-slate-400">
            Memuat daftar produk...
          </div>
        }
      >
        <CategoryProductSection category={slug} searchParams={searchParams} />
      </Suspense>

      {articles.length > 0 && (
        <section
          aria-labelledby="artikel-kategori"
          className="mt-10 border-t border-[#1E293B] pt-8"
        >
          <h2 id="artikel-kategori" className="text-lg font-semibold text-white">
            Ulasan &amp; Perbandingan {meta.label}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {articles.map((article) => (
              <li
                key={article.slug}
                className="group overflow-hidden rounded-xl border border-[#1E293B] bg-[#111827] transition-colors hover:border-[#00F0FF]/50"
              >
                {article.coverImage && (
                  <Link
                    href={`/artikel/${article.slug}`}
                    className="relative block aspect-[16/9] w-full border-b border-[#1E293B] bg-[#0D1321]"
                  >
                    <ArticleImage
                      src={article.coverImage}
                      alt={article.title}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </Link>
                )}
                <div className="p-4">
                  <p className="font-mono text-xs uppercase tracking-wide text-slate-400">
                    {ARTICLE_TYPE_LABEL[article.articleType]} ·{' '}
                    <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold leading-snug text-white">
                    <Link
                      href={`/artikel/${article.slug}`}
                      className="transition-colors group-hover:text-[#00F0FF]"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-slate-300">{article.excerpt}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <DisclosureBox className="mt-10" />
    </main>
  );
}
