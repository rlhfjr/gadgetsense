import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Geist_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SiteShell } from '@/components/layout/SiteShell';
import { SITE_NAME, getSiteUrl } from '@/lib/site';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-jakarta-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'GadgetSense — Ulasan & Perbandingan Gadget',
    template: '%s — GadgetSense',
  },
  description:
    'Ulasan jujur, perbandingan spesifikasi, dan harga acuan HP, tablet, serta laptop di Indonesia.',
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    images: [{ url: '/logo-gadgetsense.png', width: 512, height: 512, alt: 'GadgetSense' }],
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip bg-[#F7F7F5] text-[#111110] selection:bg-[#111110] selection:text-[#F7F7F5]">
        <Suspense fallback={<div className="flex-1">{children}</div>}>
          <SiteShell navbar={<Navbar />} footer={<Footer />}>
            {children}
          </SiteShell>
        </Suspense>
      </body>
    </html>
  );
}
