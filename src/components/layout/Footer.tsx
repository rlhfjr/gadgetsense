import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md space-y-1.5">
          <p className="text-sm font-bold tracking-tight text-neutral-900">GadgetSense</p>
          <p className="text-xs leading-relaxed text-neutral-600">
            Media ulasan dan perbandingan HP, tablet, serta laptop. Sebagian tautan belanja di
            situs ini adalah link afiliasi Shopee dan TikTok Shop.
          </p>
        </div>

        <nav aria-label="Tautan situs" className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-neutral-700">
          <Link href="/" className="hover:text-neutral-900">
            Beranda
          </Link>
          {CATEGORY_SLUGS.map((slug) => (
            <Link key={slug} href={`/kategori/${slug}`} className="hover:text-neutral-900">
              {CATEGORIES[slug].label}
            </Link>
          ))}
          <Link href="/tentang" className="hover:text-neutral-900">
            Tentang
          </Link>
          <Link href="/disclaimer" className="hover:text-neutral-900">
            Disclaimer
          </Link>
          <Link href="/kebijakan-privasi" className="hover:text-neutral-900">
            Kebijakan Privasi
          </Link>
        </nav>
      </div>
    </footer>
  );
}
