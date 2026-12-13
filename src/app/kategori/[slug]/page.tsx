import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { CATEGORIES, CATEGORY_SLUGS, isGadgetCategory } from '@/data/categories';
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

export const instant = false;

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
        <h2 id="katalog-produk" className="text-lg font-semibold text-neutral-900">
          Daftar {CATEGORIES[category].label}
        </h2>
        <p className="text-sm tabular-nums text-neutral-500">
          {filteredProducts.length} dari {allProducts.length} produk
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
              className={`inline-flex min-h-9 items-center rounded-md border px-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400 hover:text-neutral-900'
              }`}
            >
              {range.label}
            </Link>
          );
        })}
      </nav>

      {allProducts.length === 0 ? (
        <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-center">
          <p className="text-sm text-neutral-700">
            Belum ada produk {CATEGORIES[category].label} yang tersedia.
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-center">
          <p className="text-sm text-neutral-700">
            Belum ada produk {CATEGORIES[category].label} di rentang harga ini.
          </p>
          <Link
            href={`/kategori/${category}`}
            className="mt-3 inline-flex text-sm font-semibold text-neutral-900 underline underline-offset-4"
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
              <h3 className="mb-3 text-base font-semibold text-neutral-900">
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
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <header className="border-b border-neutral-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Kategori</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-2 text-neutral-600">{meta.description}</p>
      </header>

      <Suspense
        fallback={
          <div className="mt-6 rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-500">
            Memuat daftar produk...
          </div>
        }
      >
        <CategoryProductSection category={slug} searchParams={searchParams} />
      </Suspense>

      {articles.length > 0 && (
        <section aria-labelledby="artikel-kategori" className="mt-10 border-t border-neutral-200 pt-8">
          <h2 id="artikel-kategori" className="text-lg font-semibold text-neutral-900">
            Ulasan &amp; Perbandingan {meta.label}
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {articles.map((article) => (
              <li
                key={article.slug}
                className="overflow-hidden rounded-lg border border-neutral-200 bg-white transition-colors hover:border-neutral-400"
              >
                {article.coverImage && (
                  <Link
                    href={`/artikel/${article.slug}`}
                    className="relative block aspect-[16/9] w-full border-b border-neutral-200 bg-neutral-50"
                  >
                    <ArticleImage
                      src={article.coverImage}
                      alt={article.title}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </Link>
                )}
                <div className="p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                    {ARTICLE_TYPE_LABEL[article.articleType]} ·{' '}
                    <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </p>
                  <h3 className="mt-1 text-base font-semibold leading-snug text-neutral-900">
                    <Link href={`/artikel/${article.slug}`} className="hover:underline">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-neutral-600">{article.excerpt}</p>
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
