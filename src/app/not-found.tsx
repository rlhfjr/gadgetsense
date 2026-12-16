import Link from 'next/link';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { CATEGORIES, CATEGORY_BADGE_CLASS, CATEGORY_SLUGS } from '@/data/categories';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-16 sm:px-6 sm:py-24">
      <SpotlightCard className="hero-fade w-full rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-9">
        <span className="inline-block rounded border border-[#FF9E00]/40 bg-[#FF9E00]/10 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9E00]">
          ERROR 404
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
          <span className="hero-rise">Halaman Tidak Ditemukan</span>
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
          Artikel atau kategori yang kamu cari mungkin sudah dipindahkan atau URL-nya kurang tepat.
          Silakan kembali ke beranda atau pilih kategori di bawah.
        </p>

        <div className="mt-7 flex flex-wrap gap-2.5">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-full bg-[#00F0FF] px-5 text-sm font-semibold text-[#0A0E17] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#33F3FF]"
          >
            Kembali ke Beranda
          </Link>
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 ${CATEGORY_BADGE_CLASS[slug]}`}
            >
              {CATEGORIES[slug].label}
            </Link>
          ))}
        </div>
      </SpotlightCard>
    </main>
  );
}
