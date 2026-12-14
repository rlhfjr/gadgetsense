import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#0D1321]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md space-y-2">
          <div className="flex items-center gap-2">
            <Image
              src="/logo-mark.png"
              alt="GadgetSense"
              width={22}
              height={22}
              className="size-5.5 object-contain"
            />
            <p className="text-sm font-bold tracking-tight text-white">
              GADGET<span className="text-[#00F0FF]">SENSE</span>
            </p>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Tech insights &amp; gear review HP, tablet, serta laptop. Sebagian tautan belanja di
            situs ini adalah link afiliasi Shopee dan TikTok Shop.
          </p>
        </div>

        <nav
          aria-label="Tautan situs"
          className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300"
        >
          <Link href="/" className="transition-colors hover:text-[#00F0FF]">
            Beranda
          </Link>
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className="transition-colors hover:text-[#00F0FF]"
            >
              {CATEGORIES[slug].label}
            </Link>
          ))}
          <Link href="/tentang" className="transition-colors hover:text-[#00F0FF]">
            Tentang
          </Link>
          <Link href="/disclaimer" className="transition-colors hover:text-[#00F0FF]">
            Disclaimer
          </Link>
          <Link href="/kebijakan-privasi" className="transition-colors hover:text-[#00F0FF]">
            Kebijakan Privasi
          </Link>
        </nav>
      </div>
    </footer>
  );
}
