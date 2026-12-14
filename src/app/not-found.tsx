import Link from 'next/link';
import { CATEGORIES, CATEGORY_BADGE_CLASS, CATEGORY_SLUGS } from '@/data/categories';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-16 sm:py-24">
      <span className="rounded border border-[#FF9E00]/40 bg-[#FF9E00]/10 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9E00]">
        ERROR 404
      </span>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
        Artikel atau kategori yang kamu cari mungkin sudah dipindahkan atau URL-nya kurang tepat.
        Silakan kembali ke beranda atau pilih kategori di bawah.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center rounded-md bg-[#00F0FF] px-4 text-sm font-semibold text-[#0A0E17] transition-colors hover:bg-[#33F3FF]"
        >
          Kembali ke Beranda
        </Link>
        {CATEGORY_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/kategori/${slug}`}
            className={`inline-flex min-h-10 items-center rounded-md border px-4 font-mono text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-85 ${CATEGORY_BADGE_CLASS[slug]}`}
          >
            {CATEGORIES[slug].label}
          </Link>
        ))}
      </div>
    </main>
  );
}
