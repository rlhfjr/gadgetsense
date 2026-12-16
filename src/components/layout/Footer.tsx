import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Footer() {
  return (
    <footer className="border-t border-[#111110]/10 bg-[#0E0E0D] text-[#F7F7F5]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col gap-10 border-b border-[#F7F7F5]/12 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md space-y-3.5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo-mark.png"
                alt="GadgetSense"
                width={22}
                height={22}
                className="size-5.5 object-contain"
              />
              <span className="text-base font-bold tracking-[-0.03em] text-[#F7F7F5]">
                GadgetSense
              </span>
            </Link>
            <p className="text-xs leading-[1.75] text-[#F7F7F5]/65 sm:text-[13px]">
              Tech insights &amp; gear review HP, tablet, serta laptop. Sebagian tautan belanja di
              situs ini adalah link afiliasi Shopee dan TikTok Shop yang tidak memengaruhi
              penilaian redaksi.
            </p>
          </div>

          <nav
            aria-label="Tautan situs"
            className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[#F7F7F5]/75 sm:text-[13px]"
          >
            <Link href="/" className="nav-underline py-0.5 transition-colors hover:text-[#F7F7F5]">
              Beranda
            </Link>
            {CATEGORY_SLUGS.map((slug) => (
              <Link
                key={slug}
                href={`/kategori/${slug}`}
                className="nav-underline py-0.5 transition-colors hover:text-[#F7F7F5]"
              >
                {CATEGORIES[slug].label}
              </Link>
            ))}
            <Link
              href="/tentang"
              className="nav-underline py-0.5 transition-colors hover:text-[#F7F7F5]"
            >
              Tentang
            </Link>
            <Link
              href="/disclaimer"
              className="nav-underline py-0.5 transition-colors hover:text-[#F7F7F5]"
            >
              Disclaimer
            </Link>
            <Link
              href="/kebijakan-privasi"
              className="nav-underline py-0.5 transition-colors hover:text-[#F7F7F5]"
            >
              Kebijakan Privasi
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 font-mono text-[11px] text-[#F7F7F5]/60 sm:flex-row sm:items-center sm:justify-between">
          <p>GADGETSENSE · TECH EDITORIAL &amp; GEAR COMPARISON</p>
          <p>DATA HARGA &amp; STOK ACUAN MARKETPLACE INDONESIA</p>
        </div>
      </div>
    </footer>
  );
}
