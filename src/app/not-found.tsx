import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-16 sm:py-24">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-600">
        Artikel atau kategori yang kamu cari mungkin sudah dipindahkan atau URL-nya kurang tepat.
        Silakan kembali ke beranda atau pilih kategori di bawah.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center rounded-md bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Kembali ke Beranda
        </Link>
        {CATEGORY_SLUGS.map((slug) => (
          <Link
            key={slug}
            href={`/kategori/${slug}`}
            className="inline-flex min-h-10 items-center rounded-md border border-neutral-200 bg-white px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-400"
          >
            {CATEGORIES[slug].label}
          </Link>
        ))}
      </div>
    </main>
  );
}
