import Link from 'next/link';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';
import { ARTICLE_TYPE_LABEL, getAllArticles } from '@/lib/cms';
import { formatDate } from '@/lib/format';

const FEATURED_COMPARE_IDS = [
  'hp-samsung-galaxy-a56',
  'tablet-xiaomi-pad-7',
  'laptop-asus-vivobook-14',
];

export default async function HomePage() {
  const articles = await getAllArticles();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-12">
      <section className="border-b border-neutral-200 pb-6">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Ulasan &amp; Perbandingan Gadget Tanpa Basa-Basi
        </h1>
        <p className="mt-2 max-w-2xl text-neutral-600">
          Spesifikasi ringkas, catatan isi boks, dan harga acuan HP, tablet, serta laptop untuk
          membantu keputusan beli yang rasional.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className="inline-flex min-h-9 items-center rounded-md border border-neutral-200 bg-neutral-50 px-3 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400 hover:bg-white"
            >
              Jelajahi {CATEGORIES[slug].label}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="artikel-terbaru" className="mt-8">
        <h2 id="artikel-terbaru" className="text-xl font-semibold text-neutral-900">
          Artikel Terbaru
        </h2>
        {articles.length === 0 ? (
          <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-6 text-center">
            <p className="text-sm text-neutral-600">
              Belum ada artikel yang dipublikasikan saat ini.
            </p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {articles.map((article) => (
              <li
                key={article.slug}
                className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition-colors hover:border-neutral-400"
              >
                {article.coverImage && (
                  <Link
                    href={`/artikel/${article.slug}`}
                    className="relative block aspect-[16/9] w-full border-b border-neutral-200 bg-neutral-50"
                  >
                    <ArticleImage
                      src={article.coverImage}
                      alt={article.title}
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
                    {ARTICLE_TYPE_LABEL[article.articleType]} · {CATEGORIES[article.category].label}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold leading-snug text-neutral-900">
                    <Link href={`/artikel/${article.slug}`} className="hover:underline">
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600">
                    {article.excerpt}
                  </p>
                  <p className="mt-4 text-xs tabular-nums text-neutral-500">
                    Diperbarui <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="pilihan-redaksi" className="mt-10">
        <h2 id="pilihan-redaksi" className="text-xl font-semibold text-neutral-900">
          Pilihan Redaksi
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {FEATURED_COMPARE_IDS.map((id) => (
            <ProductVerdictCard key={id} productId={id} />
          ))}
        </div>
      </section>

      <section aria-labelledby="bandingkan-cepat" className="mt-10">
        <h2 id="bandingkan-cepat" className="text-xl font-semibold text-neutral-900">
          Perbandingan Cepat
        </h2>
        <div className="mt-4">
          <SpecComparisonTable productIds={FEATURED_COMPARE_IDS} />
        </div>
      </section>

      <DisclosureBox className="mt-10" />
    </main>
  );
}
