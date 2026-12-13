-- GadgetSense: skema tabel artikel untuk Supabase (PostgreSQL)
-- Jalankan seluruh skrip ini di Supabase Dashboard -> SQL Editor.

-- 1. Tabel artikel -----------------------------------------------------------
create table if not exists public.articles (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique
                         check (slug ~ '^[a-z0-9][a-z0-9_-]{0,199}$'),
  title                text not null check (length(trim(title)) > 0),
  article_type         text not null
                         check (article_type in ('review', 'comparison', 'guide')),
  category             text not null
                         check (category in ('hp', 'tablet', 'laptop')),
  excerpt              text not null default '',
  -- ID produk dari src/data/affiliates.ts (AFFILIATE_PRODUCTS)
  featured_product_ids text[] not null default '{}',
  pros                 text[] not null default '{}',
  cons                 text[] not null default '{}',
  -- Isi artikel: array blok JSON. Format yang didukung:
  --   {"type":"h2","text":"..."}            subjudul H2 (tombol affiliate otomatis setelah H2 kedua)
  --   {"type":"h3","text":"..."}
  --   {"type":"p","text":"..."}
  --   {"type":"ul","items":["...","..."]}
  --   {"type":"affiliateButtonBlock","productId":"...","note":"..."}
  --   {"type":"specComparisonBlock","title":"...","productIds":["...","..."]}
  --   {"type":"productSpotlightBlock","productId":"...","badge":"...","summary":"..."}
  -- Alternatif: string teks sederhana dengan baris "## " (H2), "### " (H3), dan "- " (poin).
  body                 jsonb not null default '[]'::jsonb,
  published_at         timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  is_published         boolean not null default false
);

create index if not exists articles_published_idx
  on public.articles (is_published, published_at desc);

create index if not exists articles_category_idx
  on public.articles (category)
  where is_published;

-- 2. updated_at otomatis ------------------------------------------------------
create or replace function public.set_articles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_articles_updated_at();

-- 3. Row Level Security -------------------------------------------------------
-- Publik (anon & authenticated) hanya boleh MEMBACA artikel yang sudah terbit.
-- Insert/update/delete dilakukan lewat Supabase Dashboard atau service_role key
-- (service_role selalu melewati RLS), jadi tidak ada policy tulis untuk publik.
alter table public.articles enable row level security;

drop policy if exists "Publik dapat membaca artikel terbit" on public.articles;
create policy "Publik dapat membaca artikel terbit"
  on public.articles
  for select
  to anon, authenticated
  using (is_published = true);

grant select on public.articles to anon, authenticated;

-- 4. Revalidasi cache Next.js -------------------------------------------------
-- Buat Database Webhook di Supabase Dashboard -> Database -> Webhooks:
--   Table  : public.articles
--   Events : INSERT, UPDATE, DELETE
--   Type   : HTTP Request, POST
--   URL    : https://<domain-anda>/api/revalidate
--   Header : x-revalidate-secret: <nilai REVALIDATE_SECRET>

-- 5. Contoh data (opsional) ---------------------------------------------------
insert into public.articles
  (slug, title, article_type, category, excerpt, featured_product_ids, pros, cons, body,
   published_at, is_published)
values (
  'ulasan-samsung-galaxy-a56-5g',
  'Ulasan Samsung Galaxy A56 5G: Layar Cerah, Dukungan Update Panjang',
  'review',
  'hp',
  'Galaxy A56 5G membawa layar Super AMOLED 120Hz yang nyaman di luar ruangan dan Exynos 1580 yang stabil untuk pemakaian harian.',
  array['hp-samsung-galaxy-a56', 'hp-redmi-note-14'],
  array['Layar Super AMOLED 120Hz terang dan akurat.', 'Baterai 5.000 mAh awet seharian dengan pengisian 45W.'],
  array['Kepala charger tidak disertakan di dalam boks penjualan.'],
  '[
    {"type": "h2", "text": "Desain dan Kenyamanan Layar"},
    {"type": "p", "text": "Panel Super AMOLED 6,7 inci 120Hz tetap terbaca jelas di bawah matahari siang."},
    {"type": "h2", "text": "Performa Harian dan Kamera"},
    {"type": "p", "text": "Exynos 1580 dengan RAM 8GB cukup lapang untuk aplikasi kerja dan gim populer."},
    {"type": "ul", "items": ["Kamera utama 50MP tajam di siang hari.", "Perekaman video 4K stabil."]},
    {"type": "h2", "text": "Kesimpulan"},
    {"type": "p", "text": "Pilihan HP Rp5 jutaan yang minim kompromi untuk 3–4 tahun pemakaian."}
  ]'::jsonb,
  '2026-12-08',
  true
)
on conflict (slug) do nothing;
