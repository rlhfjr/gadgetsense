import type { Metadata } from 'next';
import Link from 'next/link';
import { DisclosureBox } from '@/components/affiliate/DisclosureBox';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';

export const metadata: Metadata = {
  title: { absolute: 'Tentang GadgetSense | GadgetSense' },
  description:
    'Mengenal pendekatan editorial GadgetSense dalam mengulas dan membandingkan HP, tablet, serta laptop secara ringkas dan objektif.',
};

export default function TentangPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <p className="hero-fade font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#66645E]">
            Editorial
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-[#111110] sm:text-4xl">
            <span className="hero-rise">Tentang GadgetSense</span>
          </h1>
          <p
            style={{ animationDelay: '120ms' }}
            className="hero-fade mt-4 text-sm leading-[1.8] text-[#52504A] sm:text-base"
          >
            Media ulasan dan perbandingan gadget yang berfokus pada kejelasan spesifikasi, catatan
            isi boks, dan konteks harga di Indonesia.
          </p>

          <div
            style={{ animationDelay: '200ms' }}
            className="hero-fade mt-6 flex flex-wrap gap-2 border-t border-[#111110]/10 pt-5"
          >
            {CATEGORY_SLUGS.map((slug) => (
              <Link
                key={slug}
                href={`/kategori/${slug}`}
                className="inline-flex min-h-9 items-center rounded-full border border-[#111110]/12 bg-white px-4 font-mono text-xs font-semibold text-[#3F3D39] transition-colors hover:border-[#111110] hover:bg-[#111110] hover:text-[#F7F7F5]"
              >
                {CATEGORIES[slug].label}
              </Link>
            ))}
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-7">
          <Reveal>
            <SpotlightCard className="rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#77746C]">
                01
              </span>
              <h2 className="mt-2.5 text-xl font-bold tracking-[-0.025em] text-[#111110]">
                Cara Kami Mengulas Gadget
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-[#3F3D39] sm:text-[15px]">
                GadgetSense menyajikan ulasan HP, tablet, dan laptop tanpa bahasa pemasaran yang
                berlebihan. Setiap artikel merangkum kelebihan, kekurangan, serta spesifikasi inti
                yang paling memengaruhi pemakaian harian seperti layar, prosesor, baterai, dan
                kelengkapan boks.
              </p>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={70}>
            <SpotlightCard className="rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#77746C]">
                02
              </span>
              <h2 className="mt-2.5 text-xl font-bold tracking-[-0.025em] text-[#111110]">
                Transparansi Harga dan Afiliasi
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-[#3F3D39] sm:text-[15px]">
                Harga acuan yang ditampilkan di setiap kartu produk dilengkapi tanggal pengecekan
                terakhir agar pembaca tahu kapan data tersebut dicatat. Sebagian tautan menuju
                Shopee dan TikTok Shop merupakan tautan afiliasi yang membantu operasional redaksi
                tanpa menambah biaya bagi pembaca.
              </p>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={140}>
            <SpotlightCard className="rounded-3xl border border-[#111110]/10 bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-semibold tabular-nums text-[#77746C]">
                03
              </span>
              <h2 className="mt-2.5 text-xl font-bold tracking-[-0.025em] text-[#111110]">
                Jelajahi Kategori
              </h2>
              <p className="mt-3 text-sm leading-[1.8] text-[#3F3D39] sm:text-[15px]">
                Kamu dapat membandingkan produk berdasarkan rentang anggaran melalui halaman{' '}
                <Link
                  href="/kategori/hp"
                  className="font-semibold text-[#111110] underline underline-offset-4"
                >
                  HP
                </Link>
                ,{' '}
                <Link
                  href="/kategori/tablet"
                  className="font-semibold text-[#111110] underline underline-offset-4"
                >
                  Tablet
                </Link>
                , dan{' '}
                <Link
                  href="/kategori/laptop"
                  className="font-semibold text-[#111110] underline underline-offset-4"
                >
                  Laptop
                </Link>
                .
              </p>
            </SpotlightCard>
          </Reveal>

          <Reveal delay={180}>
            <DisclosureBox />
          </Reveal>
        </div>
      </div>
    </main>
  );
}
