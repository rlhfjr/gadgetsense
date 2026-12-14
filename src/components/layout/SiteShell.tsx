'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface SiteShellProps {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteShell({ navbar, footer, children }: SiteShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <div className="min-h-screen bg-neutral-50 text-neutral-900">{children}</div>;
  }

  return (
    <>
      {navbar}
      <div className="bg-tech-grid flex-1 text-slate-100">{children}</div>
      {footer}
    </>
  );
}
