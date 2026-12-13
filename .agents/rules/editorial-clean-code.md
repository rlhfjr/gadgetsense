# Aturan UI Anti-Slop & Clean Code — GadgetSense

## 1. Aturan Tampilan (Anti-AI Slop)
- Bangun identitas visual **GadgetSense** bergaya media teknologi (tech-editorial) yang bersih, padat informasi, dan nyaman dibaca di HP (mobile-first).
- DILARANG memakai gradient mencolok, neon glow, glassmorphism berlebihan, atau bayangan (shadow) tebal.
- Gunakan warna netral (putih `bg-white`, abu-abu muda `bg-neutral-50`, teks gelap berkontras tinggi `text-neutral-900`) dan garis batas tipis (`border-neutral-200`).
- Warna mencolok hanya boleh dipakai untuk tombol beli Shopee dan TikTok Shop.
- Gunakan `tabular-nums` pada angka harga dan spesifikasi agar sejajar rapi.
- Jangan menaruh ikon hiasan yang tidak membawa fungsi jelas.

## 2. Aturan Kode (Clean Code & Stack)
- Gunakan Next.js (App Router), TypeScript, Tailwind CSS, dan `@tailwindcss/typography` (serta `lucide-react` hanya untuk ikon fungsional kecil).
- DILARANG meng-install UI framework berat seperti MUI, Chakra UI, Ant Design, Bootstrap, atau DaisyUI.
- Utamakan Server Components; gunakan `'use client'` hanya pada komponen yang memang butuh interaksi klik atau filter.
- Hindari memakai tipe `any` di TypeScript, dan pastikan tidak ada error atau kode sampah yang tidak terpakai.