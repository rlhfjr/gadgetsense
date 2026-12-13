interface DisclosureBoxProps {
  className?: string;
}

export function DisclosureBox({ className = '' }: DisclosureBoxProps) {
  return (
    <aside
      role="note"
      aria-label="Pengungkapan link afiliasi"
      className={`rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-700 ${className}`}
    >
      <p>
        <span className="font-semibold text-neutral-900">Pengungkapan:</span> Link Shopee dan TikTok
        Shop di halaman ini adalah link afiliasi. Jika kamu membeli lewat link tersebut, GadgetSense
        bisa mendapat komisi tanpa biaya tambahan untukmu. Komisi tidak memengaruhi penilaian kami.
      </p>
      <p className="mt-1.5">
        Harga dan stok adalah acuan saat tanggal pengecekan dan bisa berubah sewaktu-waktu. Selalu cek
        ulang di halaman toko sebelum membayar.
      </p>
    </aside>
  );
}
