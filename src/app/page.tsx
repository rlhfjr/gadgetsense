import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { ArticleImage } from '@/components/article/ArticleImage';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import { Reveal, RevealListItem } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { CATEGORIES, CATEGORY_BADGE_CLASS, CATEGORY_SLUGS } from '@/data/categories';
import { ARTICLE_TYPE_LABEL, getAllArticles } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import { getAllAffiliateProducts } from '@/lib/products';

const GENZ_NEED_TAGS = [
  {
    label: 'Gaming',
    href: '/kategori/hp?harga=3m-5m',
    accent: 'text-[#00F0FF] border-[#00F0FF]/30 bg-[#00F0FF]/10 hover:border-[#00F0FF]/60',
  },
  {
    label: 'Kamera',
    href: '/kategori/hp?harga=5m-10m',
    accent: 'text-[#00F0FF] border-[#00F0FF]/30 bg-[#00F0FF]/10 hover:border-[#00F0FF]/60',
  },
  {
    label: 'Baterai Awet',
    href: '/kategori/hp?harga=under-3m',
    accent: 'text-[#39FF14] border-[#39FF14]/30 bg-[#39FF14]/10 hover:border-[#39FF14]/60',
  },
  {
    label: 'Kuliah / Kerja',
    href: '/kategori/laptop',
    accent: 'text-[#FF9E00] border-[#FF9E00]/30 bg-[#FF9E00]/10 hover:border-[#FF9E00]/60',
  },
  {
    label: 'Worth It',
    href: '/kategori/tablet',
    accent: 'text-[#39FF14] border-[#39FF14]/30 bg-[#39FF14]/10 hover:border-[#39FF14]/60',
  },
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Bento Hero */}
      <section className="grid gap-4 lg:grid-cols-12">
        <SpotlightCard className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-9 lg:col-span-8 lg:p-10">
          <div>
            <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#00F0FF]">
              <span className="size-1.5 rounded-full bg-[#00F0FF]" aria-hidden="true" />
              Tech Insights &amp; Gear Review
            </span>
            <h1 className="mt-5 text-[clamp(1.85rem,3.6vw,3rem)] font-bold leading-[1.08] tracking-[-0.035em] text-white">
              <span className="block overflow-hidden pb-0.5">
                <span style={{ animationDelay: '70ms' }} className="hero-rise">
                  Ulasan &amp; Perbandingan
                </span>
              </span>
              <span className="block overflow-hidden pb-0.5">
                <span style={{ animationDelay: '150ms' }} className="hero-rise text-[#00F0FF]">
                  Gadget Tanpa Basa-Basi.
                </span>
              </span>
            </h1>
            <p
              style={{ animationDelay: '230ms' }}
              className="hero-fade mt-4 max-w-2xl text-sm leading-[1.75] text-slate-300 sm:text-base"
            >
              Spesifikasi inti, catatan isi boks, dan harga acuan HP, tablet, serta laptop untuk
              keputusan beli yang cepat dan rasional.
            </p>
          </div>

          <div
            style={{ animationDelay: '310ms' }}
            className="hero-fade mt-7 space-y-3 border-t border-[#1E293B] pt-5"
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Cari Sesuai Kebutuhan
            </p>
            <div className="flex flex-wrap gap-2">
              {GENZ_NEED_TAGS.map((tag) => (
                <Link
                  key={tag.label}
                  href={tag.href}
                  className={`inline-flex min-h-8 items-center rounded-full border px-3 py-1 font-mono text-xs font-medium transition-all duration-300 hover:-translate-y-0.5 ${tag.accent}`}
                >
                  #{tag.label}
                </Link>
              ))}
            </div>
          </div>
        </SpotlightCard>

        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
          {CATEGORY_SLUGS.map((slug, index) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              style={{ animationDelay: `${110 + index * 70}ms` }}
              className="hero-fade block"
            >
              <SpotlightCard className="card-lift group flex h-full items-center justify-between rounded-2xl border border-[#1E293B] bg-[#131B2E] p-4 sm:p-5 hover:border-[#00F0FF]/50">
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      0{index + 1}
                    </span>
                    <span
                      className={`inline-block rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
                    >
                      {CATEGORIES[slug].label}
                    </span>
                  </div>
                  <p className="mt-2.5 truncate text-sm font-semibold tracking-[-0.015em] text-white transition-colors group-hover:text-[#00F0FF]">
                    {CATEGORIES[slug].title}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-400">
                    {CATEGORIES[slug].description}
                  </p>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#1E293B] bg-[#0D1321] text-slate-400 transition-all duration-300 group-hover:border-[#00F0FF]/50 group-hover:text-[#00F0FF]">
                  <ArrowUpRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </span>
              </SpotlightCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Artikel Terbaru Bento */}
      <section aria-labelledby="artikel-terbaru" className="mt-14 sm:mt-16">
        <Reveal>
          <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3.5">
            <h2
              id="artikel-terbaru"
              className="text-xl font-bold tracking-[-0.025em] text-white sm:text-2xl"
            >
              Artikel Terbaru
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {articles.length} ARTIKEL
            </span>
          </div>
        </Reveal>

        {articles.length === 0 ? (
          <Reveal delay={80}>
            <div className="mt-5 rounded-2xl border border-[#1E293B] bg-[#111827] p-6 text-sm text-slate-400">
              Belum ada artikel yang dipublikasikan saat ini.
            </div>
          </Reveal>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <RevealListItem
                key={article.slug}
                delay={Math.min(index, 5) * 70}
                className={index === 0 && articles.length >= 3 ? 'md:col-span-2 lg:col-span-2' : ''}
              >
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
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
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
                    <h3 className="mt-3 text-lg font-semibold leading-snug tracking-[-0.015em] text-white">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="transition-colors duration-200 group-hover:text-[#00F0FF]"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#1E293B] pt-3.5 font-mono text-xs tabular-nums text-slate-400">
                      <span>
                        UPDATE <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                      </span>
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition-colors group-hover:text-[#00F0FF]"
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
        )}
      </section>

      {highlightProductIds.length > 0 && (
        <section aria-labelledby="pilihan-redaksi" className="mt-14 sm:mt-16">
          <Reveal>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3.5">
              <h2
                id="pilihan-redaksi"
                className="text-xl font-bold tracking-[-0.025em] text-white sm:text-2xl"
              >
                Pilihan Redaksi
              </h2>
              <span className="font-mono text-xs text-[#39FF14]">WORTH IT PICKS</span>
            </div>
          </Reveal>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {highlightProductIds.map((id, index) => (
              <Reveal key={id} delay={index * 80}>
                <ProductVerdictCard productId={id} className="h-full" />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {highlightProductIds.length >= 2 && (
        <section aria-labelledby="bandingkan-cepat" className="mt-14 sm:mt-16">
          <Reveal>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#1E293B] pb-3.5">
              <h2
                id="bandingkan-cepat"
                className="text-xl font-bold tracking-[-0.025em] text-white sm:text-2xl"
              >
                Perbandingan Cepat
              </h2>
              <span className="font-mono text-xs text-slate-400">SPEC MATRIX</span>
            </div>
          </Reveal>
          <Reveal delay={80} className="mt-5">
            <SpecComparisonTable productIds={highlightProductIds} />
          </Reveal>
        </section>
      )}

      <Reveal delay={60}>
        <DisclosureBox className="mt-12" />
      </Reveal>
    </main>
  );
}
