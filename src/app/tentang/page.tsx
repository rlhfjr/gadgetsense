import type { Metadata } from 'next';
import Link from 'next/link';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';

export const metadata: Metadata = {
  title: { absolute: 'Tentang GadgetSense | GadgetSense' },
  description:
    'Mengenal pendekatan editorial GadgetSense dalam mengulas dan membandingkan HP, tablet, serta laptop secara ringkas dan objektif.',
};

export default function TentangPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <header className="border-b border-neutral-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Editorial</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Tentang GadgetSense
        </h1>
        <p className="mt-2 text-neutral-600">
          Media ulasan dan perbandingan gadget yang berfokus pada kejelasan spesifikasi, catatan isi
          boks, dan konteks harga di Indonesia.
        </p>
      </header>

      <div className="prose prose-neutral mt-8 max-w-none">
        <h2>Cara Kami Mengulas Gadget</h2>
        <p>
          GadgetSense menyajikan ulasan HP, tablet, dan laptop tanpa bahasa pemasaran yang
          berlebihan. Setiap artikel merangkum kelebihan, kekurangan, serta spesifikasi inti yang
          paling memengaruhi pemakaian harian seperti layar, prosesor, baterai, dan kelengkapan
          boks.
        </p>

        <h2>Transparansi Harga dan Afiliasi</h2>
        <p>
          Harga acuan yang ditampilkan di setiap kartu produk dilengkapi tanggal pengecekan terakhir
          agar pembaca tahu kapan data tersebut dicatat. Sebagian tautan menuju Shopee dan TikTok
          Shop merupakan tautan afiliasi yang membantu operasional redaksi tanpa menambah biaya
          bagi pembaca.
        </p>

        <h2>Jelajahi Kategori</h2>
        <p>
          Kamu dapat membandingkan produk berdasarkan rentang anggaran melalui halaman{' '}
          <Link href="/kategori/hp">HP</Link>, <Link href="/kategori/tablet">Tablet</Link>, dan{' '}
          <Link href="/kategori/laptop">Laptop</Link>.
        </p>
      </div>

      <DisclosureBox className="mt-8" />
    </main>
  );
}
