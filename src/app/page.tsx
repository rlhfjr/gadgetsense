import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { CATEGORIES, CATEGORY_BADGE_CLASS, CATEGORY_SLUGS } from '@/data/categories';
import { ARTICLE_TYPE_LABEL, getAllArticles } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { getAllAffiliateProducts } from '@/lib/products';

const GENZ_NEED_TAGS = [
  { label: 'Gaming', href: '/kategori/hp?harga=3m-5m', accent: 'text-[#00F0FF] border-[#00F0FF]/30 bg-[#00F0FF]/10' },
  { label: 'Kamera', href: '/kategori/hp?harga=5m-10m', accent: 'text-[#00F0FF] border-[#00F0FF]/30 bg-[#00F0FF]/10' },
  { label: 'Baterai Awet', href: '/kategori/hp?harga=under-3m', accent: 'text-[#39FF14] border-[#39FF14]/30 bg-[#39FF14]/10' },
  { label: 'Kuliah / Kerja', href: '/kategori/laptop', accent: 'text-[#FF9E00] border-[#FF9E00]/30 bg-[#FF9E00]/10' },
  { label: 'Worth It', href: '/kategori/tablet', accent: 'text-[#39FF14] border-[#39FF14]/30 bg-[#39FF14]/10' },
] as const;

export default async function HomePage() {
  const [articles, allProducts] = await Promise.all([
    getAllArticles(),
    getAllAffiliateProducts(),
  ]);

  const featuredProductIds = Array.from(
    new Set(articles.flatMap((article) => article.featuredProductIds)),
  ).slice(0, 3);
  const highlightProductIds =
    featuredProductIds.length > 0
      ? featuredProductIds
      : allProducts.slice(0, 3).map((product) => product.id);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-10">
      {/* Bento Hero */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#1E293B] bg-[#111827] p-5 sm:p-7 lg:col-span-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#00F0FF]">
              Tech Insights &amp; Gear Review
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Ulasan &amp; Perbandingan Gadget Tanpa Basa-Basi
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Spesifikasi inti, catatan isi boks, dan harga acuan HP, tablet, serta laptop untuk
              keputusan beli yang cepat dan rasional.
            </p>
          </div>

          <div className="mt-6 space-y-3 border-t border-[#1E293B] pt-4">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Cari Sesuai Kebutuhan
            </p>
            <div className="flex flex-wrap gap-2">
              {GENZ_NEED_TAGS.map((tag) => (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className={`inline-flex min-h-8 items-center rounded border px-2.5 py-1 font-mono text-xs font-medium transition-opacity hover:opacity-85 ${tag.accent}`}
                >
                  #{tag.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className="group flex items-center justify-between rounded-xl border border-[#1E293B] bg-[#131B2E] p-4 transition-colors hover:border-[#00F0FF]/50"
            >
              <div className="min-w-0 pr-3">
                <span
                  className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
                >
                  {CATEGORIES[slug].label}
                </span>
                <p className="mt-2 truncate text-sm font-semibold text-white">
                  {CATEGORIES[slug].title}
                </p>
              </div>
              <ArrowUpRight
                className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00F0FF]"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Artikel Terbaru Bento */}
      <section aria-labelledby="artikel-terbaru" className="mt-10">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3">
          <h2 id="artikel-terbaru" className="text-xl font-bold tracking-tight text-white">
            Artikel Terbaru
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            {articles.length} ARTIKEL
          </span>
        </div>

        {articles.length === 0 ? (
          <div className="mt-4 rounded-xl border border-[#1E293B] bg-[#111827] p-6 text-sm text-slate-400">
            Belum ada artikel yang dipublikasikan saat ini.
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <li
                key={article.slug}
                className={`group flex flex-col overflow-hidden rounded-xl border border-[#1E293B] bg-[#111827] transition-colors hover:border-[#00F0FF]/50 ${
                  index === 0 && articles.length >= 3 ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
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
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[article.category]}`}
                    >
                      {CATEGORIES[article.category].label}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      {ARTICLE_TYPE_LABEL[article.articleType]}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold leading-snug text-white">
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
                  <p className="mt-4 border-t border-[#1E293B] pt-3 font-mono text-xs tabular-nums text-slate-400">
                    UPDATE <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {highlightProductIds.length > 0 && (
        <section aria-labelledby="pilihan-redaksi" className="mt-10">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3">
            <h2 id="pilihan-redaksi" className="text-xl font-bold tracking-tight text-white">
              Pilihan Redaksi
            </h2>
            <span className="font-mono text-xs text-[#39FF14]">WORTH IT PICKS</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {highlightProductIds.map((id) => (
              <ProductVerdictCard key={id} productId={id} />
            ))}
          </div>
        </section>
      )}

      {highlightProductIds.length >= 2 && (
        <section aria-labelledby="bandingkan-cepat" className="mt-10">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3">
            <h2 id="bandingkan-cepat" className="text-xl font-bold tracking-tight text-white">
              Perbandingan Cepat
            </h2>
            <span className="font-mono text-xs text-slate-400">SPEC MATRIX</span>
          </div>
          <div className="mt-4">
            <SpecComparisonTable productIds={highlightProductIds} />
          </div>
        </section>
      )}

      <DisclosureBox className="mt-10" />
    </main>
  );
}
