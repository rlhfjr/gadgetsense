'use client';

import { useState, useTransition } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteProductAction,
  saveProductAction,
  toggleProductStockAction,
  type SaveProductInput,
} from '@/app/admin/actions';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';
import { formatDate } from '@/lib/format';
import type { AdminAffiliateProduct } from '@/lib/products';
import type { GadgetCategory } from '@/types/gadget';

interface ProductManagerProps {
  products: AdminAffiliateProduct[];
  canMutate: boolean;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

function createEmptyProductForm(): SaveProductInput {
  return {
    isEditing: false,
    id: '',
    slug: '',
    name: '',
    brand: '',
    category: 'hp',
    priceRef: 0,
    priceLabel: '',
    lastChecked: new Date().toISOString().slice(0, 10),
    inStock: true,
    inBoxNotes: '',
    shopee: 'https://shopee.co.id/',
    tiktok: 'https://www.tiktok.com/shop',
    specs: {
      display: '',
      processor: '',
      ramStorage: '',
      batteryCharging: '',
      cameraOrPort: '',
      weight: '',
    },
    isActive: true,
  };
}

function toFormInput(product: AdminAffiliateProduct): SaveProductInput {
  return {
    isEditing: true,
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category,
    priceRef: product.priceRef,
    priceLabel: product.priceLabel,
    lastChecked: product.lastChecked.slice(0, 10),
    inStock: product.inStock,
    inBoxNotes: product.inBoxNotes ?? '',
    shopee: product.links.shopee,
    tiktok: product.links.tiktok,
    specs: { ...product.specs },
    isActive: product.isActive,
  };
}

export function ProductManager({ products, canMutate, onFeedback }: ProductManagerProps) {
  const [editingForm, setEditingForm] = useState<SaveProductInput | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    onFeedback(null);

    startTransition(async () => {
      const res = await saveProductAction(editingForm);
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal menyimpan produk.' });
        return;
      }
      setEditingForm(null);
      onFeedback({
        type: 'success',
        text: 'Produk affiliate disimpan dan cache situs langsung diperbarui.',
      });
    });
  };

  const handleToggleStock = (product: AdminAffiliateProduct) => {
    onFeedback(null);
    startTransition(async () => {
      const res = await toggleProductStockAction({
        id: product.id,
        category: product.category,
        nextInStock: !product.inStock,
      });
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal mengubah status stok.' });
        return;
      }
      onFeedback({
        type: 'success',
        text: `Stok "${product.name}" diubah menjadi ${!product.inStock ? 'Tersedia' : 'Stok Kosong'}.`,
      });
    });
  };

  const handleDelete = (product: AdminAffiliateProduct) => {
    if (!window.confirm(`Hapus produk "${product.name}" (${product.id})?`)) return;
    onFeedback(null);
    startTransition(async () => {
      const res = await deleteProductAction({ id: product.id, category: product.category });
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal menghapus produk.' });
        return;
      }
      onFeedback({ type: 'success', text: `Produk "${product.name}" dihapus.` });
    });
  };

  if (editingForm) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-[#111110]/10 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111110]/10 pb-4">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#111110]">
            {editingForm.isEditing ? `Edit Produk: ${editingForm.name}` : 'Tambah Produk Baru'}
          </h2>
          <button
            type="button"
            onClick={() => setEditingForm(null)}
            className="rounded-full border border-[#111110]/15 px-3.5 py-1.5 text-sm font-medium text-[#3F3D39] transition-colors hover:border-[#111110] hover:text-[#111110]"
          >
            Batal
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prod-id" className="block text-sm font-medium text-[#111110]">
              ID Produk
            </label>
            <input
              id="prod-id"
              type="text"
              required
              disabled={editingForm.isEditing}
              placeholder="hp-samsung-galaxy-a56"
              value={editingForm.id}
              onChange={(e) => setEditingForm({ ...editingForm, id: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 font-mono text-sm text-[#111110] disabled:bg-[#F1F0EC] disabled:text-[#5C5A54] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-slug" className="block text-sm font-medium text-[#111110]">
              Slug Produk
            </label>
            <input
              id="prod-slug"
              type="text"
              required
              placeholder="samsung-galaxy-a56-5g"
              value={editingForm.slug}
              onChange={(e) => setEditingForm({ ...editingForm, slug: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 font-mono text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-name" className="block text-sm font-medium text-[#111110]">
              Nama Produk
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={editingForm.name}
              onChange={(e) => setEditingForm({ ...editingForm, name: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-brand" className="block text-sm font-medium text-[#111110]">
              Brand
            </label>
            <input
              id="prod-brand"
              type="text"
              required
              value={editingForm.brand}
              onChange={(e) => setEditingForm({ ...editingForm, brand: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-cat" className="block text-sm font-medium text-[#111110]">
              Kategori
            </label>
            <select
              id="prod-cat"
              value={editingForm.category}
              onChange={(e) =>
                setEditingForm({ ...editingForm, category: e.target.value as GadgetCategory })
              }
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 bg-white px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            >
              {CATEGORY_SLUGS.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORIES[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prod-checked" className="block text-sm font-medium text-[#111110]">
              Tanggal Cek Harga
            </label>
            <input
              id="prod-checked"
              type="date"
              required
              value={editingForm.lastChecked}
              onChange={(e) => setEditingForm({ ...editingForm, lastChecked: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm tabular-nums text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-price-ref" className="block text-sm font-medium text-[#111110]">
              Harga Acuan (Angka IDR)
            </label>
            <input
              id="prod-price-ref"
              type="number"
              min={0}
              required
              value={editingForm.priceRef}
              onChange={(e) => {
                const val = Number(e.target.value) || 0;
                setEditingForm({
                  ...editingForm,
                  priceRef: val,
                  priceLabel: `Rp${val.toLocaleString('id-ID')}`,
                });
              }}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm tabular-nums text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-price-label" className="block text-sm font-medium text-[#111110]">
              Label Harga Tampil
            </label>
            <input
              id="prod-price-label"
              type="text"
              required
              placeholder="Rp5.999.000"
              value={editingForm.priceLabel}
              onChange={(e) => setEditingForm({ ...editingForm, priceLabel: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm tabular-nums text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-shopee" className="block text-sm font-medium text-[#111110]">
              Link Affiliate Shopee
            </label>
            <input
              id="prod-shopee"
              type="url"
              value={editingForm.shopee}
              onChange={(e) => setEditingForm({ ...editingForm, shopee: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-tiktok" className="block text-sm font-medium text-[#111110]">
              Link Affiliate TikTok Shop
            </label>
            <input
              id="prod-tiktok"
              type="url"
              value={editingForm.tiktok}
              onChange={(e) => setEditingForm({ ...editingForm, tiktok: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="prod-box" className="block text-sm font-medium text-[#111110]">
              Catatan Isi Boks (Opsional)
            </label>
            <input
              id="prod-box"
              type="text"
              value={editingForm.inBoxNotes}
              onChange={(e) => setEditingForm({ ...editingForm, inBoxNotes: e.target.value })}
              className="mt-1.5 block w-full rounded-xl border border-[#111110]/15 px-3 py-2 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
            />
          </div>
        </div>

        <fieldset className="rounded-2xl border border-[#111110]/10 p-4">
          <legend className="px-1.5 text-sm font-semibold text-[#111110]">
            Spesifikasi Ringkas
          </legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {(
              [
                ['display', 'Layar'],
                ['processor', 'Prosesor'],
                ['ramStorage', 'RAM / Memori'],
                ['batteryCharging', 'Baterai & Charging'],
                ['cameraOrPort', 'Kamera / Port'],
                ['weight', 'Bobot'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label
                  htmlFor={`spec-${key}`}
                  className="block text-xs font-medium text-[#52504A]"
                >
                  {label}
                </label>
                <input
                  id={`spec-${key}`}
                  type="text"
                  value={editingForm.specs[key]}
                  onChange={(e) =>
                    setEditingForm({
                      ...editingForm,
                      specs: { ...editingForm.specs, [key]: e.target.value },
                    })
                  }
                  className="mt-1 block w-full rounded-xl border border-[#111110]/15 px-2.5 py-1.5 text-sm text-[#111110] focus:border-[#111110] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#111110]/10 pt-4">
          <div className="flex flex-wrap gap-5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#111110]">
              <input
                type="checkbox"
                checked={editingForm.inStock}
                onChange={(e) => setEditingForm({ ...editingForm, inStock: e.target.checked })}
                className="size-4 accent-[#111110]"
              />
              Stok Tersedia
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#111110]">
              <input
                type="checkbox"
                checked={editingForm.isActive}
                onChange={(e) => setEditingForm({ ...editingForm, isActive: e.target.checked })}
                className="size-4 accent-[#111110]"
              />
              Tampilkan di Katalog Publik
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingForm(null)}
              className="min-h-10 rounded-full border border-[#111110]/15 px-4 text-sm font-medium text-[#3F3D39] hover:border-[#111110] hover:text-[#111110]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || !canMutate}
              className="min-h-10 rounded-full bg-[#111110] px-5 text-sm font-semibold text-[#F7F7F5] hover:bg-[#353530] disabled:cursor-not-allowed disabled:bg-[#EAE9E4] disabled:text-[#5C5A54]"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#111110]">
            Katalog Produk Affiliate
          </h2>
          <p className="text-sm text-[#52504A]">
            Ubah stok, harga acuan, tanggal cek, dan link Shopee / TikTok Shop secara instan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onFeedback(null);
            setEditingForm(createEmptyProductForm());
          }}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#111110] px-4 text-sm font-semibold text-[#F7F7F5] hover:bg-[#353530]"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tambah Produk Baru
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#111110]/10 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#111110]/10 bg-[#F1F0EC] font-mono text-xs font-semibold uppercase tracking-wide text-[#5C5A54]">
              <th className="px-4 py-3">Produk</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga Acuan</th>
              <th className="px-4 py-3">Dicek</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111110]/8">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-[#F7F7F5]">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#111110]">{product.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-[#66645E]">{product.id}</p>
                </td>
                <td className="px-4 py-3 text-[#3F3D39]">
                  {CATEGORIES[product.category].label}
                </td>
                <td className="px-4 py-3 font-mono font-semibold tabular-nums text-[#111110]">
                  {product.priceLabel}
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#52504A]">
                  {formatDate(product.lastChecked)}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled={isPending || !canMutate}
                    onClick={() => handleToggleStock(product)}
                    className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                      product.inStock
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                  >
                    {product.inStock ? 'Tersedia' : 'Stok Kosong'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onFeedback(null);
                        setEditingForm(toFormInput(product));
                      }}
                      aria-label={`Edit ${product.name}`}
                      className="rounded-lg border border-[#111110]/12 p-1.5 text-[#52504A] hover:border-[#111110] hover:text-[#111110]"
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={isPending || !canMutate}
                      onClick={() => handleDelete(product)}
                      aria-label={`Hapus ${product.name}`}
                      className="rounded-lg border border-[#111110]/12 p-1.5 text-[#52504A] hover:border-red-300 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
