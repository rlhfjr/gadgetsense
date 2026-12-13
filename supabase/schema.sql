-- GadgetSense: skema tabel artikel & produk affiliate untuk Supabase (PostgreSQL)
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
  cover_image          text,
  featured_product_ids text[] not null default '{}',
  pros                 text[] not null default '{}',
  cons                 text[] not null default '{}',
  -- Isi artikel: array blok JSON atau teks Markdown ("## ", "### ", "- ").
  body                 jsonb not null default '[]'::jsonb,
  published_at         timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  is_published         boolean not null default false
);

alter table public.articles
  add column if not exists cover_image text;

create index if not exists articles_published_idx
  on public.articles (is_published, published_at desc);

create index if not exists articles_category_idx
  on public.articles (category)
  where is_published;

-- 2. Tabel produk affiliate --------------------------------------------------
create table if not exists public.affiliate_products (
  id            text primary key
                  check (id ~ '^[a-z0-9][a-z0-9_-]{0,120}$'),
  slug          text not null unique
                  check (slug ~ '^[a-z0-9][a-z0-9_-]{0,199}$'),
  name          text not null check (length(trim(name)) > 0),
  brand         text not null check (length(trim(brand)) > 0),
  category      text not null check (category in ('hp', 'tablet', 'laptop')),
  specs         jsonb not null default '{}'::jsonb,
  price_ref     bigint not null default 0 check (price_ref >= 0),
  price_label   text not null default '',
  last_checked  date not null default current_date,
  in_stock      boolean not null default true,
  in_box_notes  text,
  links         jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  updated_at    timestamptz not null default now()
);

create index if not exists affiliate_products_category_idx
  on public.affiliate_products (category, price_ref asc)
  where is_active;

-- 3. updated_at otomatis -----------------------------------------------------
create or replace function public.set_row_updated_at()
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
  for each row execute function public.set_row_updated_at();

drop trigger if exists affiliate_products_set_updated_at on public.affiliate_products;
create trigger affiliate_products_set_updated_at
  before update on public.affiliate_products
  for each row execute function public.set_row_updated_at();

-- 4. Row Level Security ------------------------------------------------------
-- Publik (anon & authenticated) hanya boleh MEMBACA artikel terbit dan produk aktif.
-- Operasi tulis (INSERT, UPDATE, DELETE) dilakukan lewat server Next.js menggunakan
-- SUPABASE_SERVICE_ROLE_KEY setelah verifikasi sesi Supabase Auth admin.
alter table public.articles enable row level security;
alter table public.affiliate_products enable row level security;

drop policy if exists "Publik dapat membaca artikel terbit" on public.articles;
create policy "Publik dapat membaca artikel terbit"
  on public.articles
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Publik dapat membaca produk aktif" on public.affiliate_products;
create policy "Publik dapat membaca produk aktif"
  on public.affiliate_products
  for select
  to anon, authenticated
  using (is_active = true);

grant select on public.articles to anon, authenticated;
grant select on public.affiliate_products to anon, authenticated;

-- 4b. Supabase Storage bucket untuk gambar artikel -------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'article-images',
  'article-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Publik dapat melihat gambar artikel" on storage.objects;
create policy "Publik dapat melihat gambar artikel"
  on storage.objects
  for select
  to public
  using (bucket_id = 'article-images');

drop policy if exists "Admin dapat mengunggah gambar artikel" on storage.objects;
create policy "Admin dapat mengunggah gambar artikel"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'article-images');

drop policy if exists "Admin dapat memperbarui gambar artikel" on storage.objects;
create policy "Admin dapat memperbarui gambar artikel"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'article-images')
  with check (bucket_id = 'article-images');

drop policy if exists "Admin dapat menghapus gambar artikel" on storage.objects;
create policy "Admin dapat menghapus gambar artikel"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'article-images');

-- 5. Seed produk affiliate awal (dari src/data/affiliates.ts) ----------------
insert into public.affiliate_products
  (id, slug, name, brand, category, specs, price_ref, price_label, last_checked, in_stock, in_box_notes, links, is_active)
values
  (
    'hp-samsung-galaxy-a56',
    'samsung-galaxy-a56-5g',
    'Samsung Galaxy A56 5G',
    'Samsung',
    'hp',
    '{"display":"6,7\" Super AMOLED, 120Hz, FHD+","processor":"Exynos 1580","ramStorage":"8GB / 256GB","batteryCharging":"5.000 mAh, 45W","cameraOrPort":"50MP utama + 12MP ultrawide + 5MP makro","weight":"198 g"}'::jsonb,
    5999000,
    'Rp5.999.000',
    '2026-12-10',
    true,
    'Kabel USB-C ke USB-C dan ejector SIM. Tanpa kepala charger.',
    '{"shopee":"https://shopee.co.id/","tiktok":"https://www.tiktok.com/shop"}'::jsonb,
    true
  ),
  (
    'hp-redmi-note-14',
    'redmi-note-14',
    'Redmi Note 14',
    'Xiaomi',
    'hp',
    '{"display":"6,67\" AMOLED, 120Hz, FHD+","processor":"MediaTek Helio G99-Ultra","ramStorage":"8GB / 256GB","batteryCharging":"5.500 mAh, 33W","cameraOrPort":"108MP utama + 2MP makro + 2MP depth","weight":"196 g"}'::jsonb,
    2799000,
    'Rp2.799.000',
    '2026-12-10',
    true,
    'Charger 33W, kabel USB-C, dan case bening.',
    '{"shopee":"https://shopee.co.id/","tiktok":"https://www.tiktok.com/shop"}'::jsonb,
    true
  ),
  (
    'tablet-samsung-tab-a9-plus',
    'samsung-galaxy-tab-a9-plus',
    'Samsung Galaxy Tab A9+',
    'Samsung',
    'tablet',
    '{"display":"11\" TFT LCD, 90Hz, WUXGA","processor":"Snapdragon 695","ramStorage":"8GB / 128GB","batteryCharging":"7.040 mAh, 15W","cameraOrPort":"8MP belakang + 5MP depan","weight":"480 g"}'::jsonb,
    3499000,
    'Rp3.499.000',
    '2026-12-09',
    true,
    null,
    '{"shopee":"https://shopee.co.id/","tiktok":"https://www.tiktok.com/shop"}'::jsonb,
    true
  ),
  (
    'tablet-xiaomi-pad-7',
    'xiaomi-pad-7',
    'Xiaomi Pad 7',
    'Xiaomi',
    'tablet',
    '{"display":"11,2\" IPS LCD, 144Hz, 3.2K","processor":"Snapdragon 7+ Gen 3","ramStorage":"8GB / 256GB","batteryCharging":"8.850 mAh, 45W","cameraOrPort":"13MP belakang + 8MP depan","weight":"500 g"}'::jsonb,
    5499000,
    'Rp5.499.000',
    '2026-12-09',
    false,
    'Kabel USB-C. Charger 45W, stylus, dan keyboard dijual terpisah.',
    '{"shopee":"https://shopee.co.id/","tiktok":"https://www.tiktok.com/shop"}'::jsonb,
    true
  ),
  (
    'laptop-asus-vivobook-14',
    'asus-vivobook-14-oled',
    'ASUS Vivobook 14 OLED',
    'ASUS',
    'laptop',
    '{"display":"14\" OLED, 2.8K, 120Hz","processor":"Intel Core Ultra 5 125H","ramStorage":"16GB / 512GB SSD","batteryCharging":"75 Wh, USB-C 65W","cameraOrPort":"2× USB-C, 2× USB-A, HDMI 1.4, jack audio","weight":"1,4 kg"}'::jsonb,
    11999000,
    'Rp11.999.000',
    '2026-12-11',
    true,
    'Adaptor USB-C 65W. Windows 11 Home dan Office Home 2024 terpasang.',
    '{"shopee":"https://shopee.co.id/","tiktok":"https://www.tiktok.com/shop"}'::jsonb,
    true
  )
on conflict (id) do nothing;

-- 6. Seed artikel contoh (opsional) ------------------------------------------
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
