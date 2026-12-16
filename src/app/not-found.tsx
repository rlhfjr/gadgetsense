import Link from 'next/link';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { CATEGORIES, CATEGORY_BADGE_CLASS, CATEGORY_SLUGS } from '@/data/categories';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-16 sm:px-6 sm:py-24">
      <SpotlightCard className="hero-fade w-full rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-10">
        <span className="inline-block rounded-full border border-[#111110]/15 bg-[#F1F0EC] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-[#111110]">
          ERROR 404
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-4xl">
          <span className="hero-rise">Halaman Tidak Ditemukan</span>
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#52504A] sm:text-base">
          Artikel atau kategori yang kamu cari mungkin sudah dipindahkan atau URL-nya kurang tepat.
          Silakan kembali ke beranda atau pilih kategori di bawah.
        </p>

        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-full bg-[#111110] px-5 text-sm font-semibold text-[#F7F7F5] transition-opacity duration-300 hover:opacity-85"
          >
            Kembali ke Beranda
          </Link>
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 font-mono text-xs font-semibold uppercase tracking-wider transition-colors duration-200 hover:border-[#111110] ${CATEGORY_BADGE_CLASS[slug]}`}
            >
              {CATEGORIES[slug].label}
            </Link>
          ))}
        </div>
      </SpotlightCard>
    </main>
  );
}
