import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Navbar() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-neutral-900 whitespace-nowrap"
        >
          GadgetSense
        </Link>

        <nav aria-label="Kategori utama" className="flex items-center gap-1 sm:gap-2">
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
            >
              {CATEGORIES[slug].label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
