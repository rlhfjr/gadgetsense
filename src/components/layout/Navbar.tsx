'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  ...CATEGORY_SLUGS.map((slug) => ({
    href: `/kategori/${slug}`,
    label: CATEGORIES[slug].label,
  })),
  { href: '/tentang', label: 'Tentang' },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const isRouteActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href) ?? false;
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#1E293B]/90 bg-[#0A0E17]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center gap-2.5 whitespace-nowrap text-base font-bold tracking-[-0.02em] text-white transition-opacity duration-300 hover:opacity-85"
        >
          <Image
            src="/logo-mark.png"
            alt="Logo GadgetSense"
            width={28}
            height={28}
            priority
            className="size-7 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span>
            GADGET<span className="text-[#00F0FF]">SENSE</span>
          </span>
        </Link>

        <nav aria-label="Kategori utama" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`nav-underline py-1 font-mono text-xs font-semibold uppercase tracking-wider transition-colors duration-200 ${
                  active ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center md:flex">
          <Link
            href="/kategori/hp"
            className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-[#1E293B] bg-[#111827] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-200 transition-all duration-300 hover:border-[#00F0FF]/60 hover:bg-[#131B2E] hover:text-[#00F0FF]"
          >
            <span>Katalog Gear</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 text-slate-400 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00F0FF]"
            />
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex size-10 items-center justify-center rounded-full border border-[#1E293B] bg-[#111827] text-slate-200 transition-colors hover:border-[#00F0FF]/50 hover:text-white md:hidden"
        >
          {menuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="hero-fade border-t border-[#1E293B] bg-[#0D1321]/98 px-4 py-4 backdrop-blur-md md:hidden"
        >
          <nav aria-label="Navigasi mobile" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => {
              const active = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-[#00F0FF]/50 bg-[#00F0FF]/10 text-[#00F0FF]'
                      : 'border-[#1E293B] bg-[#111827] text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="size-3.5 opacity-60" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#1E293B]/80 pt-3 text-xs text-slate-400">
            <Link
              href="/disclaimer"
              onClick={() => setMenuOpen(false)}
              className="transition-colors hover:text-[#00F0FF]"
            >
              Disclaimer
            </Link>
            <Link
              href="/kebijakan-privasi"
              onClick={() => setMenuOpen(false)}
              className="transition-colors hover:text-[#00F0FF]"
            >
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
