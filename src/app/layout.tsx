import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SiteShell } from '@/components/layout/SiteShell';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'GadgetSense — Ulasan & Perbandingan Gadget',
    template: '%s — GadgetSense',
  },
  description:
    'Ulasan jujur, perbandingan spesifikasi, dan harga acuan HP, tablet, serta laptop di Indonesia.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-neutral-900">
        <Suspense fallback={<div className="flex-1">{children}</div>}>
          <SiteShell navbar={<Navbar />} footer={<Footer />}>
            {children}
          </SiteShell>
        </Suspense>
      </body>
    </html>
  );
}
