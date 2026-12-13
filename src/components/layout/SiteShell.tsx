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
  const isStudio = pathname?.startsWith('/studio');

  if (isStudio) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <>
      {navbar}
      <div className="flex-1">{children}</div>
      {footer}
    </>
  );
}
