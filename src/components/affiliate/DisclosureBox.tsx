interface DisclosureBoxProps {
  className?: string;
}

export function DisclosureBox({ className = '' }: DisclosureBoxProps) {
  return (
    <aside
      role="note"
      aria-label="Pengungkapan link afiliasi"
      className={`rounded-2xl border border-[#1E293B] bg-[#0D1321]/90 px-5 py-4 text-xs leading-relaxed text-slate-400 sm:text-sm ${className}`}
    >
      <p>
        <span className="font-semibold text-white">Pengungkapan:</span> Link Shopee dan TikTok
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
