'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  deleteArticleAction,
  saveArticleAction,
  toggleArticlePublishAction,
  type SaveArticleInput,
} from '@/app/admin/actions';
import { ARTICLE_TYPE_LABEL, type ArticleType } from '@/data/article-types';
import { CATEGORIES, CATEGORY_SLUGS } from '@/data/categories';
import type { AdminArticle } from '@/lib/cms';
import { formatDate } from '@/lib/format';
import type { AdminAffiliateProduct } from '@/lib/products';
import type { GadgetCategory } from '@/types/gadget';

interface ArticleManagerProps {
  articles: AdminArticle[];
  products: AdminAffiliateProduct[];
  canMutate: boolean;
  onFeedback: (msg: { type: 'success' | 'error'; text: string } | null) => void;
}

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

function createEmptyArticleForm(): SaveArticleInput {
  return {
    title: '',
    slug: '',
    articleType: 'review',
    category: 'hp',
    excerpt: '',
    featuredProductIds: [],
    pros: [''],
    cons: [''],
    bodyText: '## Ringkasan Awal\n\nTulis paragraf pembuka di sini.\n\n## Performa dan Fitur\n\nKartu produk affiliate akan disisipkan otomatis setelah subjudul H2 kedua ini.\n\n## Kesimpulan\n\nTulis kesimpulan di sini.',
    publishedAt: new Date().toISOString().slice(0, 10),
    isPublished: false,
  };
}

function toFormInput(article: AdminArticle): SaveArticleInput {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    articleType: article.articleType,
    category: article.category,
    excerpt: article.excerpt,
    featuredProductIds: [...article.featuredProductIds],
    pros: article.pros.length > 0 ? [...article.pros] : [''],
    cons: article.cons.length > 0 ? [...article.cons] : [''],
    bodyText: article.rawBodyText,
    publishedAt: article.publishedAt.slice(0, 10),
    isPublished: article.isPublished,
  };
}

export function ArticleManager({
  articles,
  products,
  canMutate,
  onFeedback,
}: ArticleManagerProps) {
  const [editingForm, setEditingForm] = useState<SaveArticleInput | null>(null);
  const [slugLocked, setSlugLocked] = useState(false);
  const [isPending, startTransition] = useTransition();

  const openNew = () => {
    onFeedback(null);
    setSlugLocked(false);
    setEditingForm(createEmptyArticleForm());
  };

  const openEdit = (article: AdminArticle) => {
    onFeedback(null);
    setSlugLocked(true);
    setEditingForm(toFormInput(article));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;
    onFeedback(null);

    startTransition(async () => {
      const res = await saveArticleAction(editingForm);
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal menyimpan artikel.' });
        return;
      }
      setEditingForm(null);
      onFeedback({
        type: 'success',
        text: 'Artikel disimpan dan cache halaman publik langsung diperbarui.',
      });
    });
  };

  const handleTogglePublish = (article: AdminArticle) => {
    onFeedback(null);
    startTransition(async () => {
      const res = await toggleArticlePublishAction({
        id: article.id,
        slug: article.slug,
        category: article.category,
        nextPublished: !article.isPublished,
      });
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal mengubah status.' });
        return;
      }
      onFeedback({
        type: 'success',
        text: `Artikel "${article.title}" kini ${!article.isPublished ? 'Published' : 'Draft'}.`,
      });
    });
  };

  const handleDelete = (article: AdminArticle) => {
    if (!window.confirm(`Hapus artikel "${article.title}"? Tindakan ini permanen.`)) {
      return;
    }
    onFeedback(null);
    startTransition(async () => {
      const res = await deleteArticleAction({
        id: article.id,
        slug: article.slug,
        category: article.category,
      });
      if (!res.ok) {
        onFeedback({ type: 'error', text: res.error ?? 'Gagal menghapus artikel.' });
        return;
      }
      onFeedback({ type: 'success', text: `Artikel "${article.title}" dihapus.` });
    });
  };

  const updateListField = (field: 'pros' | 'cons', index: number, value: string) => {
    if (!editingForm) return;
    const next = [...editingForm[field]];
    next[index] = value;
    setEditingForm({ ...editingForm, [field]: next });
  };

  const addListRow = (field: 'pros' | 'cons') => {
    if (!editingForm) return;
    setEditingForm({ ...editingForm, [field]: [...editingForm[field], ''] });
  };

  const removeListRow = (field: 'pros' | 'cons', index: number) => {
    if (!editingForm) return;
    const next = editingForm[field].filter((_, i) => i !== index);
    setEditingForm({ ...editingForm, [field]: next.length > 0 ? next : [''] });
  };

  const toggleFeaturedProduct = (productId: string) => {
    if (!editingForm) return;
    const exists = editingForm.featuredProductIds.includes(productId);
    const next = exists
      ? editingForm.featuredProductIds.filter((id) => id !== productId)
      : [...editingForm.featuredProductIds, productId];
    setEditingForm({ ...editingForm, featuredProductIds: next });
  };

  if (editingForm) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-lg border border-neutral-200 bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <h2 className="text-lg font-semibold text-neutral-900">
            {editingForm.id ? 'Edit Artikel' : 'Buat Artikel Baru'}
          </h2>
          <button
            type="button"
            onClick={() => setEditingForm(null)}
            className="rounded-md border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-neutral-400"
          >
            Batal
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="art-title" className="block text-sm font-medium text-neutral-800">
              Judul Artikel
            </label>
            <input
              id="art-title"
              type="text"
              required
              value={editingForm.title}
              onChange={(e) => {
                const title = e.target.value;
                setEditingForm({
                  ...editingForm,
                  title,
                  slug: slugLocked ? editingForm.slug : slugifyTitle(title),
                });
              }}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="art-slug" className="block text-sm font-medium text-neutral-800">
              Slug URL
            </label>
            <input
              id="art-slug"
              type="text"
              required
              value={editingForm.slug}
              onChange={(e) => {
                setSlugLocked(true);
                setEditingForm({ ...editingForm, slug: e.target.value });
              }}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 font-mono text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="art-date" className="block text-sm font-medium text-neutral-800">
              Tanggal Terbit
            </label>
            <input
              id="art-date"
              type="date"
              required
              value={editingForm.publishedAt}
              onChange={(e) => setEditingForm({ ...editingForm, publishedAt: e.target.value })}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm tabular-nums text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="art-type" className="block text-sm font-medium text-neutral-800">
              Jenis Artikel
            </label>
            <select
              id="art-type"
              value={editingForm.articleType}
              onChange={(e) =>
                setEditingForm({ ...editingForm, articleType: e.target.value as ArticleType })
              }
              className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
            >
              {(Object.keys(ARTICLE_TYPE_LABEL) as ArticleType[]).map((type) => (
                <option key={type} value={type}>
                  {ARTICLE_TYPE_LABEL[type]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="art-cat" className="block text-sm font-medium text-neutral-800">
              Kategori
            </label>
            <select
              id="art-cat"
              value={editingForm.category}
              onChange={(e) =>
                setEditingForm({ ...editingForm, category: e.target.value as GadgetCategory })
              }
              className="mt-1 block w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
            >
              {CATEGORY_SLUGS.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORIES[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="art-excerpt" className="block text-sm font-medium text-neutral-800">
              Ringkasan (Excerpt)
            </label>
            <textarea
              id="art-excerpt"
              rows={2}
              value={editingForm.excerpt}
              onChange={(e) => setEditingForm({ ...editingForm, excerpt: e.target.value })}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-neutral-800">Featured Product IDs</p>
          <p className="text-xs text-neutral-500">
            Pilih produk untuk kartu atas, sisipan otomatis setelah H2 kedua, dan Sticky Mobile Bar.
          </p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {products.map((product) => {
              const checked = editingForm.featuredProductIds.includes(product.id);
              return (
                <label
                  key={product.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm ${
                    checked
                      ? 'border-neutral-900 bg-neutral-50 font-medium text-neutral-900'
                      : 'border-neutral-200 bg-white text-neutral-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeaturedProduct(product.id)}
                    className="size-4 accent-neutral-900"
                  />
                  <span className="truncate">{product.name}</span>
                  <span className="ml-auto shrink-0 text-xs uppercase text-neutral-500">
                    {product.category}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {(['pros', 'cons'] as const).map((field) => (
            <div key={field} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-800">
                  {field === 'pros' ? 'Kelebihan (Pros)' : 'Kekurangan (Cons)'}
                </span>
                <button
                  type="button"
                  onClick={() => addListRow(field)}
                  className="text-xs font-medium text-neutral-700 underline underline-offset-2 hover:text-neutral-900"
                >
                  + Tambah baris
                </button>
              </div>
              {editingForm[field].map((item, idx) => (
                <div key={`${field}-${idx}`} className="flex gap-1.5">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateListField(field, idx, e.target.value)}
                    placeholder={field === 'pros' ? 'Poin kelebihan...' : 'Poin kekurangan...'}
                    className="block w-full rounded-md border border-neutral-300 px-2.5 py-1.5 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeListRow(field, idx)}
                    aria-label="Hapus baris"
                    className="rounded-md border border-neutral-200 px-2.5 text-xs text-neutral-500 hover:border-neutral-400 hover:text-neutral-900"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div>
          <label htmlFor="art-body" className="block text-sm font-medium text-neutral-800">
            Isi Artikel (Markdown: <code>## H2</code>, <code>### H3</code>, <code>- poin</code>)
          </label>
          <p className="mt-0.5 text-xs text-neutral-500">
            Kartu tombol affiliate disisipkan otomatis tepat setelah subjudul <code>## H2</code>{' '}
            kedua.
          </p>
          <textarea
            id="art-body"
            rows={12}
            value={editingForm.bodyText}
            onChange={(e) => setEditingForm({ ...editingForm, bodyText: e.target.value })}
            className="mt-1.5 block w-full rounded-md border border-neutral-300 px-3 py-2 font-mono text-sm leading-relaxed text-neutral-900 focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral-800">
            <input
              type="checkbox"
              checked={editingForm.isPublished}
              onChange={(e) => setEditingForm({ ...editingForm, isPublished: e.target.checked })}
              className="size-4 accent-neutral-900"
            />
            Publish artikel ke situs publik
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditingForm(null)}
              className="min-h-10 rounded-md border border-neutral-200 px-4 text-sm font-medium text-neutral-700 hover:border-neutral-400"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isPending || !canMutate}
              className="min-h-10 rounded-md bg-neutral-900 px-5 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
            >
              {isPending ? 'Menyimpan...' : 'Simpan Artikel'}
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
          <h2 className="text-lg font-semibold text-neutral-900">Daftar Artikel</h2>
          <p className="text-sm text-neutral-600">
            Kelola draf, publikasi, dan produk utama di setiap artikel.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-neutral-900 px-3.5 text-sm font-medium text-white hover:bg-neutral-800"
        >
          <Plus className="size-4" aria-hidden="true" />
          Buat Artikel Baru
        </button>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-600">
          Belum ada artikel di database. Klik <strong>Buat Artikel Baru</strong> untuk memulai.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                <th className="px-4 py-3">Artikel</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Terbit</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {articles.map((article) => (
                <tr key={article.id ?? article.slug} className="hover:bg-neutral-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-neutral-900">{article.title}</p>
                    <p className="mt-0.5 font-mono text-xs text-neutral-500">
                      /artikel/{article.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-neutral-700">
                    {CATEGORIES[article.category].label} ·{' '}
                    <span className="text-xs text-neutral-500">
                      {ARTICLE_TYPE_LABEL[article.articleType]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={isPending || !canMutate}
                      onClick={() => handleTogglePublish(article)}
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
                        article.isPublished
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'border-neutral-200 bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                      }`}
                    >
                      {article.isPublished ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-neutral-600">
                    {formatDate(article.publishedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {article.isPublished && (
                        <Link
                          href={`/artikel/${article.slug}`}
                          target="_blank"
                          aria-label={`Buka ${article.title}`}
                          className="rounded-md border border-neutral-200 p-1.5 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                        >
                          <ExternalLink className="size-4" aria-hidden="true" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(article)}
                        aria-label={`Edit ${article.title}`}
                        className="rounded-md border border-neutral-200 p-1.5 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending || !canMutate}
                        onClick={() => handleDelete(article)}
                        aria-label={`Hapus ${article.title}`}
                        className="rounded-md border border-neutral-200 p-1.5 text-neutral-600 hover:border-red-300 hover:text-red-700 disabled:opacity-50"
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
      )}
    </section>
  );
}
