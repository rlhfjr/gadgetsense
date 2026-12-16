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
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header>
        <SpotlightCard className="hero-fade rounded-2xl border border-[#1E293B] bg-[#111827] p-6 sm:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#39FF14]">
            Legal
          </p>
          <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            <span className="hero-rise">Kebijakan Privasi</span>
          </h1>
          <p className="mt-3 leading-relaxed text-slate-300">
            Bagaimana GadgetSense menangani data teknis kunjungan dan pencatatan klik tautan
            keluar.
          </p>
        </SpotlightCard>
      </header>

      <Reveal delay={80}>
        <div className="prose prose-invert mt-9 max-w-none prose-headings:tracking-tight prose-headings:text-white prose-p:leading-[1.75] prose-p:text-slate-300 prose-a:text-[#00F0FF]">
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
