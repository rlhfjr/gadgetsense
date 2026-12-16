'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ReadingProgressBar } from '@/components/article/ReadingProgressBar';

interface SiteShellProps {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteShell({ navbar, footer, children }: SiteShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');
  const isArticleDetail = Boolean(
    pathname && pathname.startsWith('/artikel/') && pathname !== '/artikel/__placeholder__',
  );

  if (isAdmin) {
    return <div className="min-h-screen bg-neutral-50 text-neutral-900">{children}</div>;
  }

  return (
    <>
      {isArticleDetail && <ReadingProgressBar />}
      {navbar}
      <div className="bg-tech-grid flex-1 text-slate-100">{children}</div>
      {footer}
    </>
  );
}
