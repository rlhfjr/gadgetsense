import Image from 'next/image';
import Link from 'next/link';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1E293B] bg-[#0D1321]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 whitespace-nowrap text-base font-bold tracking-tight text-white transition-opacity hover:opacity-90"
        >
          <Image
            src="/logo-mark.png"
            alt="Logo GadgetSense"
            width={28}
            height={28}
            priority
            className="size-7 shrink-0 object-contain"
          />
          <span>
            GADGET<span className="text-[#00F0FF]">SENSE</span>
          </span>
        </Link>

        <nav aria-label="Kategori utama" className="flex items-center gap-1 sm:gap-2">
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/kategori/${slug}`}
              className="rounded-md border border-transparent px-2.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300 transition-colors hover:border-[#1E293B] hover:bg-[#111827] hover:text-[#00F0FF]"
            >
              {CATEGORIES[slug].label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
