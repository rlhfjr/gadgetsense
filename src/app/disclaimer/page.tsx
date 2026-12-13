import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: { absolute: 'Disclaimer Afiliasi & Harga | GadgetSense' },
  description:
    'Penjelasan resmi mengenai tautan afiliasi Shopee dan TikTok Shop, harga acuan, serta ketersediaan stok produk di GadgetSense.',
};

export default function DisclaimerPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <header className="border-b border-neutral-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Transparansi</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
          Disclaimer Afiliasi &amp; Harga
        </h1>
        <p className="mt-2 text-neutral-600">
          Informasi penting mengenai tautan belanja, harga acuan, dan independensi ulasan di
          GadgetSense.
        </p>
      </header>

      <div className="prose prose-neutral mt-8 max-w-none">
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
          Harga acuan dan status stok di situs ini dicatat pada tanggal yang tertera di setiap kartu
          produk. Harga, promo toko resmi, dan ketersediaan barang di marketplace dapat berubah
          sewaktu-waktu mengikuti kebijakan penjual.
        </p>

        <p>
          Untuk informasi pengelolaan data analitik klik, lihat halaman{' '}
          <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>.
        </p>
      </div>
    </main>
  );
}
