interface DisclosureBoxProps {
  className?: string;
}

export function DisclosureBox({ className = '' }: DisclosureBoxProps) {
  return (
    <aside
      role="note"
      aria-label="Pengungkapan link afiliasi"
      className={`rounded-2xl border border-[#111110]/10 bg-[#F1F0EC] px-5 py-4 text-xs leading-relaxed text-[#52504A] sm:px-6 sm:py-5 sm:text-sm ${className}`}
    >
      <p>
        <span className="font-semibold text-[#111110]">Pengungkapan:</span> Link Shopee dan TikTok
        Shop di halaman ini adalah link afiliasi. Jika kamu membeli lewat link tersebut, GadgetSense
        bisa mendapat komisi tanpa biaya tambahan untukmu. Komisi tidak memengaruhi penilaian kami.
      </p>
      <p className="mt-1.5">
        Harga dan stok adalah acuan saat tanggal pengecekan dan bisa berubah sewaktu-waktu. Selalu
        cek ulang di halaman toko sebelum membayar.
      </p>
    </aside>
  );
}
