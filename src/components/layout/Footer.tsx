import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#0D1321]">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo-mark.png"
                alt="GadgetSense"
                width={22}
                height={22}
                className="size-5.5 object-contain"
              />
              <span className="text-sm font-bold tracking-[-0.02em] text-white">
                GADGET<span className="text-[#00F0FF]">SENSE</span>
              </span>
            </Link>
            <p className="text-xs leading-[1.7] text-slate-400">
              Tech insights &amp; gear review HP, tablet, serta laptop. Sebagian tautan belanja di
              situs ini adalah link afiliasi Shopee dan TikTok Shop yang tidak memengaruhi
              penilaian redaksi.
            </p>
          </div>

          <nav
            aria-label="Tautan situs"
            className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-300"
          >
            <Link href="/" className="nav-underline py-0.5 transition-colors hover:text-white">
              Beranda
            </Link>
            {CATEGORY_SLUGS.map((slug) => (
              <Link
                key={slug}
                href={`/kategori/${slug}`}
                className="nav-underline py-0.5 transition-colors hover:text-white"
              >
                {CATEGORIES[slug].label}
              </Link>
            ))}
            <Link href="/tentang" className="nav-underline py-0.5 transition-colors hover:text-white">
              Tentang
            </Link>
            <Link
              href="/disclaimer"
              className="nav-underline py-0.5 transition-colors hover:text-white"
            >
              Disclaimer
            </Link>
            <Link
              href="/kebijakan-privasi"
              className="nav-underline py-0.5 transition-colors hover:text-white"
            >
              Kebijakan Privasi
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#1E293B]/70 pt-5 font-mono text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>GADGETSENSE · TECH EDITORIAL &amp; GEAR COMPARISON</p>
          <p>DATA HARGA &amp; STOK ACUAN MARKETPLACE INDONESIA</p>
        </div>
      </div>
    </footer>
  );
}
