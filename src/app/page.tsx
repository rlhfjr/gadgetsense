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

const NEED_TAGS = [
  { label: 'Gaming', href: '/kategori/hp?harga=3m-5m' },
  { label: 'Kamera', href: '/kategori/hp?harga=5m-10m' },
  { label: 'Baterai Awet', href: '/kategori/hp?harga=under-3m' },
  { label: 'Kuliah / Kerja', href: '/kategori/laptop' },
  { label: 'Worth It', href: '/kategori/tablet' },
] as const;

const ECOSYSTEM_ROW_ONE = [
  'Samsung Galaxy',
  'Xiaomi & Redmi',
  'ASUS Vivobook',
  'Super AMOLED 120Hz',
  'OLED 2.8K',
  'Exynos & Snapdragon',
  'Intel Core Ultra',
  'Isi Boks Terverifikasi',
] as const;

const ECOSYSTEM_ROW_TWO = [
  'Baterai & Fast Charging',
  'Perbandingan Head-to-Head',
  'Harga Pasar Indonesia',
  'Shopee Mall',
  'TikTok Shop',
  'Ulasan Independen',
  'Cek Stok Berkala',
  'Filter Rentang Harga',
] as const;

function MarqueeRow({
  items,
  reverse = false,
}: {
  items: readonly string[];
  reverse?: boolean;
}) {
  const repeated = [...items, ...items];

  return (
    <div className="marquee-mask overflow-hidden py-1.5">
      <div className={`marquee-track ${reverse ? 'reverse' : ''}`}>
        {repeated.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            aria-hidden={idx >= items.length}
            className="mx-2 inline-flex shrink-0 items-center gap-2 rounded-2xl border border-[#111110]/10 bg-white px-4 py-2.5 text-xs font-semibold tracking-[-0.01em] text-[#3F3D39]"
          >
            <span className="size-1.5 rounded-full bg-[#111110]/45" aria-hidden="true" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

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
    <main className="flex-1">
      {/* Editorial Hero */}
      <section className="mx-auto w-full max-w-[1200px] px-4 pt-10 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-8">
          <SpotlightCard className="flex flex-col justify-between rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-9 lg:col-span-7 lg:p-10">
            <div>
              <span className="hero-fade inline-flex items-center gap-2 rounded-full border border-[#111110]/12 bg-[#F7F7F5] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52504A]">
                <span className="size-1.5 rounded-full bg-[#111110]" aria-hidden="true" />
                Tech Insights &amp; Gear Review
              </span>
              <h1 className="mt-5 text-[clamp(2rem,3.8vw,3.35rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[#111110]">
                <span className="block overflow-hidden pb-1.5">
                  <span style={{ animationDelay: '70ms' }} className="hero-rise">
                    Ulasan &amp; Perbandingan
                  </span>
                </span>
                <span className="block overflow-hidden pb-1.5">
                  <span style={{ animationDelay: '150ms' }} className="hero-rise text-[#4A4843]">
                    Gadget Tanpa Basa-Basi.
                  </span>
                </span>
              </h1>
              <p
                style={{ animationDelay: '230ms' }}
                className="hero-fade mt-5 max-w-xl text-sm leading-[1.8] text-[#52504A] sm:text-base"
              >
                Spesifikasi inti, catatan isi boks, dan harga acuan HP, tablet, serta laptop untuk
                keputusan beli yang cepat dan rasional.
              </p>
            </div>

            <div
              style={{ animationDelay: '310ms' }}
              className="hero-fade mt-8 space-y-3 border-t border-[#111110]/10 pt-5"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#66645E]">
                Cari Sesuai Kebutuhan
              </p>
              <div className="flex flex-wrap gap-2">
                {NEED_TAGS.map((tag) => (
                  <Link
                    key={tag.label}
                    href={tag.href}
                    className="inline-flex min-h-8 items-center rounded-full border border-[#111110]/12 bg-[#F7F7F5] px-3.5 py-1 font-mono text-xs font-medium text-[#3F3D39] transition-colors duration-200 hover:border-[#111110] hover:bg-[#111110] hover:text-[#F7F7F5]"
                  >
                    #{tag.label}
                  </Link>
                ))}
              </div>
            </div>
          </SpotlightCard>

          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
            {CATEGORY_SLUGS.map((slug, index) => (
              <Link
                key={slug}
                href={`/kategori/${slug}`}
                style={{ animationDelay: `${110 + index * 70}ms` }}
                className="hero-fade block"
              >
                <SpotlightCard className="card-lift group flex h-full items-center justify-between rounded-2xl border border-[#111110]/10 bg-white p-4 hover:border-[#111110]/30 sm:p-5">
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-[#77746C]">
                        0{index + 1}
                      </span>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[slug]}`}
                      >
                        {CATEGORIES[slug].label}
                      </span>
                    </div>
                    <p className="mt-2.5 truncate text-base font-bold tracking-[-0.02em] text-[#111110]">
                      {CATEGORIES[slug].title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#5C5A54]">
                      {CATEGORIES[slug].description}
                    </p>
                  </div>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#111110]/12 bg-[#F7F7F5] text-[#52504A] transition-colors duration-300 group-hover:border-[#111110] group-hover:bg-[#111110] group-hover:text-[#F7F7F5]">
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </SpotlightCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Band Marquee Ekosistem */}
      <section
        aria-label="Ekosistem dan fokus pengujian"
        className="border-y border-[#111110]/10 bg-[#F1F0EC] py-10 sm:py-12"
      >
        <Reveal className="mx-auto mb-6 w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="text-lg font-bold tracking-[-0.025em] text-[#111110] sm:text-xl">
              Ekosistem yang kami uji secara berkala
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#66645E]">
              DATA PRODUK &amp; SPESIFIKASI INTI
            </p>
          </div>
        </Reveal>
        <div className="space-y-2.5">
          <MarqueeRow items={ECOSYSTEM_ROW_ONE} />
          <MarqueeRow items={ECOSYSTEM_ROW_TWO} reverse />
        </div>
      </section>

      {/* Artikel Terbaru */}
      <section
        aria-labelledby="artikel-terbaru"
        className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <Reveal>
          <div className="flex items-baseline justify-between gap-4 border-b border-[#111110]/10 pb-4">
            <h2
              id="artikel-terbaru"
              className="text-2xl font-bold tracking-[-0.03em] text-[#111110] sm:text-3xl"
            >
              Artikel Terbaru
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#66645E]">
              {articles.length} ARTIKEL
            </span>
          </div>
        </Reveal>

        {articles.length === 0 ? (
          <Reveal delay={80}>
            <div className="mt-6 rounded-3xl border border-[#111110]/10 bg-white p-7 text-sm text-[#5C5A54]">
              Belum ada artikel yang dipublikasikan saat ini.
            </div>
          </Reveal>
        ) : (
          <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <RevealListItem
                key={article.slug}
                delay={Math.min(index, 5) * 70}
                className={index === 0 && articles.length >= 3 ? 'md:col-span-2 lg:col-span-2' : ''}
              >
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
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${CATEGORY_BADGE_CLASS[article.category]}`}
                      >
                        {CATEGORIES[article.category].label}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#66645E]">
                        {ARTICLE_TYPE_LABEL[article.articleType]}
                      </span>
                    </div>
                    <h3 className="mt-3.5 text-lg font-bold leading-snug tracking-[-0.02em] text-[#111110]">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="transition-opacity duration-200 group-hover:opacity-75"
                      >
                        {article.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#52504A]">
                      {article.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#111110]/8 pt-4 font-mono text-xs tabular-nums text-[#66645E]">
                      <span>
                        UPDATE <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time>
                      </span>
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#111110]"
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

      {/* Dark Band: Pilihan Redaksi */}
      {highlightProductIds.length > 0 && (
        <section
          aria-labelledby="pilihan-redaksi"
          className="bg-[#111110] py-14 text-[#F7F7F5] sm:py-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex items-baseline justify-between gap-4 border-b border-[#F7F7F5]/14 pb-4">
                <h2
                  id="pilihan-redaksi"
                  className="text-2xl font-bold tracking-[-0.03em] text-[#F7F7F5] sm:text-3xl"
                >
                  Pilihan Redaksi
                </h2>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#F7F7F5]/60">
                  WORTH IT PICKS
                </span>
              </div>
            </Reveal>
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {highlightProductIds.map((id, index) => (
                <Reveal key={id} delay={index * 80}>
                  <ProductVerdictCard productId={id} surface="dark" className="h-full" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Perbandingan Cepat & Disclosure */}
      <div className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {highlightProductIds.length >= 2 && (
          <section aria-labelledby="bandingkan-cepat">
            <Reveal>
              <div className="flex items-baseline justify-between gap-4 border-b border-[#111110]/10 pb-4">
                <h2
                  id="bandingkan-cepat"
                  className="text-2xl font-bold tracking-[-0.03em] text-[#111110] sm:text-3xl"
                >
                  Perbandingan Cepat
                </h2>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#66645E]">
                  SPEC MATRIX
                </span>
              </div>
            </Reveal>
            <Reveal delay={80} className="mt-6">
              <SpecComparisonTable productIds={highlightProductIds} />
            </Reveal>
          </section>
        )}

        <Reveal delay={60}>
          <DisclosureBox className={highlightProductIds.length >= 2 ? 'mt-12' : ''} />
        </Reveal>
      </div>
    </main>
  );
}
