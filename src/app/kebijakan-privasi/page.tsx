import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';

export const metadata: Metadata = {
  title: { absolute: 'Kebijakan Privasi | GadgetSense' },
  description:
    'Kebijakan privasi GadgetSense terkait pencatatan klik tautan afiliasi, analitik kunjungan, dan perlindungan data pengguna.',
};

export default function KebijakanPrivasiPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <SpotlightCard className="hero-fade rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-9">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#77746C]">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.035em] text-[#111110] sm:text-4xl">
            <span className="hero-rise">Kebijakan Privasi</span>
          </h1>
          <p className="mt-3 leading-relaxed text-[#52504A]">
            Bagaimana GadgetSense menangani data teknis kunjungan dan pencatatan klik tautan
            keluar.
          </p>
        </SpotlightCard>
      </header>

      <Reveal delay={80}>
        <div className="prose prose-neutral mt-9 max-w-none prose-headings:tracking-[-0.025em] prose-headings:text-[#111110] prose-p:leading-[1.8] prose-p:text-[#3F3D39] prose-a:text-[#111110] prose-a:underline prose-a:underline-offset-4">
          <h2>1. Data yang Tidak Kami Kumpulkan</h2>
          <p>
            GadgetSense tidak mewajibkan pendaftaran akun dan tidak mengumpulkan data identitas
            pribadi seperti nama, alamat rumah, atau informasi pembayaran. Seluruh transaksi terjadi
            langsung di situs atau aplikasi Shopee dan TikTok Shop.
          </p>

          <h2>2. Pencatatan Klik Tautan Afiliasi</h2>
          <p>
            Saat kamu menekan tombol beli Shopee atau TikTok Shop, situs ini dapat mencatat event
            anonim (ID produk, platform tujuan, dan kategori gadget) untuk memahami produk mana yang
            paling relevan bagi pembaca.
          </p>

          <h2>3. Tautan ke Situs Pihak Ketiga</h2>
          <p>
            Tautan keluar menuju marketplace tunduk pada kebijakan privasi masing-masing platform
            tujuan. Kami menyarankan untuk memeriksa ketentuan layanan platform terkait sebelum
            bertransaksi.
          </p>

          <p>
            Baca juga halaman <Link href="/disclaimer">Disclaimer</Link> dan{' '}
            <Link href="/tentang">Tentang GadgetSense</Link>.
          </p>
        </div>
      </Reveal>
    </main>
  );
}
