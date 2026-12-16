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
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <SpotlightCard className="hero-fade rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-9">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#77746C]">
            Transparansi
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-4xl">
            <span className="hero-rise">Disclaimer Afiliasi &amp; Harga</span>
          </h1>
          <p className="mt-3 leading-relaxed text-[#52504A]">
            Informasi penting mengenai tautan belanja, harga acuan, dan independensi ulasan di
            GadgetSense.
          </p>
        </SpotlightCard>
      </header>

      <Reveal delay={80}>
        <div className="prose prose-neutral mt-9 max-w-none prose-headings:tracking-[-0.025em] prose-headings:text-[#111110] prose-p:leading-[1.8] prose-p:text-[#3F3D39] prose-a:text-[#111110] prose-a:underline prose-a:underline-offset-4">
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
