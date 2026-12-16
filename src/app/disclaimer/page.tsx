import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';

export const metadata: Metadata = {
  title: { absolute: 'Disclaimer Afiliasi & Harga | GadgetSense' },
  description:
    'Penjelasan resmi mengenai tautan afiliasi Shopee dan TikTok Shop, harga acuan, serta ketersediaan stok produk di GadgetSense.',
};

export default function DisclaimerPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <SpotlightCard className="hero-fade rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FF9E00]">
            Transparansi
          </p>
          <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            <span className="hero-rise">Disclaimer Afiliasi &amp; Harga</span>
          </h1>
          <p className="mt-3 leading-relaxed text-slate-300">
            Informasi penting mengenai tautan belanja, harga acuan, dan independensi ulasan di
            GadgetSense.
          </p>
        </SpotlightCard>
      </header>

      <Reveal delay={80}>
        <div className="prose prose-invert mt-9 max-w-none prose-headings:tracking-tight prose-headings:text-white prose-p:leading-[1.75] prose-p:text-slate-300 prose-a:text-[#00F0FF]">
          <h2>1. Tautan Afiliasi</h2>
          <p>
            GadgetSense berpartisipasi dalam program afiliasi Shopee dan TikTok Shop. Jika kamu
            mengklik tautan produk dan melakukan pembelian, kami dapat menerima komisi kecil tanpa
            biaya tambahan apa pun pada harga yang kamu bayar.
          </p>

          <h2>2. Independensi Editorial</h2>
          <p>
            Komisi afiliasi tidak menentukan penilaian kelebihan, kekurangan, maupun rekomendasi
            produk. Kritik terhadap keterbatasan perangkat—termasuk absennya charger di boks atau
            keterbatasan port—tetap ditulis apa adanya.
          </p>

          <h2>3. Perubahan Harga dan Stok</h2>
          <p>
            Harga acuan dan status stok di situs ini dicatat pada tanggal yang tertera di setiap
            kartu produk. Harga, promo toko resmi, dan ketersediaan barang di marketplace dapat
            berubah sewaktu-waktu mengikuti kebijakan penjual.
          </p>

          <p>
            Untuk informasi pengelolaan data analitik klik, lihat halaman{' '}
            <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>.
          </p>
        </div>
      </Reveal>
    </main>
  );
}
