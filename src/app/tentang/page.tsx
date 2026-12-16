import type { Metadata } from 'next';
import Link from 'next/link';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';

export const metadata: Metadata = {
  title: { absolute: 'Tentang GadgetSense | GadgetSense' },
  description:
    'Mengenal pendekatan editorial GadgetSense dalam mengulas dan membandingkan HP, tablet, serta laptop secara ringkas dan objektif.',
};

export default function TentangPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <SpotlightCard className="hero-fade rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#00F0FF]">
            Editorial
          </p>
          <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            <span className="hero-rise">Tentang GadgetSense</span>
          </h1>
          <p className="mt-3 leading-relaxed text-slate-300">
            Media ulasan dan perbandingan gadget yang berfokus pada kejelasan spesifikasi, catatan
            isi boks, dan konteks harga di Indonesia.
          </p>
        </SpotlightCard>
      </header>

      <Reveal delay={80}>
        <div className="prose prose-invert mt-9 max-w-none prose-headings:tracking-tight prose-headings:text-white prose-p:leading-[1.75] prose-p:text-slate-300 prose-a:text-[#00F0FF]">
          <h2>Cara Kami Mengulas Gadget</h2>
          <p>
            GadgetSense menyajikan ulasan HP, tablet, dan laptop tanpa bahasa pemasaran yang
            berlebihan. Setiap artikel merangkum kelebihan, kekurangan, serta spesifikasi inti yang
            paling memengaruhi pemakaian harian seperti layar, prosesor, baterai, dan kelengkapan
            boks.
          </p>

          <h2>Transparansi Harga dan Afiliasi</h2>
          <p>
            Harga acuan yang ditampilkan di setiap kartu produk dilengkapi tanggal pengecekan
            terakhir agar pembaca tahu kapan data tersebut dicatat. Sebagian tautan menuju Shopee dan
            TikTok Shop merupakan tautan afiliasi yang membantu operasional redaksi tanpa menambah
            biaya bagi pembaca.
          </p>

          <h2>Jelajahi Kategori</h2>
          <p>
            Kamu dapat membandingkan produk berdasarkan rentang anggaran melalui halaman{' '}
            <Link href="/kategori/hp">HP</Link>, <Link href="/kategori/tablet">Tablet</Link>, dan{' '}
            <Link href="/kategori/laptop">Laptop</Link>.
          </p>
        </div>
      </Reveal>

      <Reveal delay={100}>
        <DisclosureBox className="mt-10" />
      </Reveal>
    </main>
  );
}
