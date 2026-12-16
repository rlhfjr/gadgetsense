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
    <header className="sticky top-0 z-30 border-b border-[#111110]/10 bg-[#F7F7F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap text-base font-bold tracking-[-0.03em] text-[#111110] transition-opacity duration-300 hover:opacity-75"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#111110] p-1 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo-mark.png"
              alt="Logo GadgetSense"
              width={24}
              height={24}
              priority
              className="size-5 object-contain"
            />
          </span>
          <span>GadgetSense</span>
        </Link>

        <nav aria-label="Kategori utama" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`nav-underline py-1 text-[13.5px] font-medium transition-colors duration-200 ${
                  active ? 'text-[#111110]' : 'text-[#5C5A54] hover:text-[#111110]'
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
            className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111110] px-4 text-xs font-semibold text-[#F7F7F5] transition-opacity duration-300 hover:opacity-85"
          >
            <span>Katalog Gear</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex size-10 items-center justify-center rounded-full border border-[#111110]/14 bg-white text-[#111110] transition-colors hover:border-[#111110] md:hidden"
        >
          {menuOpen ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Menu className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="hero-fade border-t border-[#111110]/10 bg-[#F7F7F5] px-4 py-4 md:hidden"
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
                  className={`flex min-h-11 items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#111110] bg-[#111110] text-[#F7F7F5]'
                      : 'border-[#111110]/10 bg-white text-[#3F3D39] hover:border-[#111110]/30 hover:text-[#111110]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="size-3.5 opacity-60" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-[#111110]/10 pt-3 text-xs font-medium text-[#5C5A54]">
            <Link
              href="/disclaimer"
              onClick={() => setMenuOpen(false)}
              className="transition-colors hover:text-[#111110]"
            >
              Disclaimer
            </Link>
            <Link
              href="/kebijakan-privasi"
              onClick={() => setMenuOpen(false)}
              className="transition-colors hover:text-[#111110]"
            >
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
