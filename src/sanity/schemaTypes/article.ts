import { defineArrayMember, defineField, defineType } from 'sanity';

export const articleSchema = defineType({
  name: 'article',
  title: 'Artikel',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Judul Artikel',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug URL',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'articleType',
      title: 'Jenis Artikel',
      type: 'string',
      options: {
        list: [
          { title: 'Ulasan', value: 'review' },
          { title: 'Perbandingan', value: 'comparison' },
          { title: 'Panduan Beli', value: 'guide' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Kategori Gadget',
      type: 'string',
      options: {
        list: [
          { title: 'HP', value: 'hp' },
          { title: 'Tablet', value: 'tablet' },
          { title: 'Laptop', value: 'laptop' },
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Ringkasan',
      type: 'text',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featuredProductIds',
      title: 'ID Produk Utama',
      description: 'Gunakan ID produk dari katalog terpusat AFFILIATE_PRODUCTS.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Tanggal Terbit',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Tanggal Diperbarui',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pros',
      title: 'Kelebihan',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'cons',
      title: 'Kekurangan',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({
      name: 'body',
      title: 'Isi Artikel',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            { title: 'Paragraf', value: 'normal' },
            { title: 'Subjudul H2', value: 'h2' },
            { title: 'Subjudul H3', value: 'h3' },
          ],
          lists: [{ title: 'Poin', value: 'bullet' }],
        }),
        defineArrayMember({
          type: 'object',
          name: 'affiliateButtonBlock',
          title: 'Blok Tombol Affiliate',
          fields: [
            defineField({
              name: 'productId',
              title: 'ID Produk (AFFILIATE_PRODUCTS)',
              type: 'string',
            }),
            defineField({
              name: 'note',
              title: 'Catatan Singkat (Opsional)',
              type: 'string',
            }),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'specComparisonBlock',
          title: 'Blok Tabel Perbandingan Spesifikasi',
          fields: [
            defineField({
              name: 'title',
              title: 'Judul Tabel (Opsional)',
              type: 'string',
            }),
            defineField({
              name: 'productIds',
              title: 'Daftar ID Produk (2–4 produk)',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
            }),
          ],
        }),
        defineArrayMember({
          type: 'object',
          name: 'productSpotlightBlock',
          title: 'Blok Sorotan Produk',
          fields: [
            defineField({
              name: 'productId',
              title: 'ID Produk (AFFILIATE_PRODUCTS)',
              type: 'string',
            }),
            defineField({
              name: 'badge',
              title: 'Label Sorotan (mis. Pilihan Redaksi)',
              type: 'string',
            }),
            defineField({
              name: 'summary',
              title: 'Alasan Singkat',
              type: 'text',
            }),
          ],
        }),
      ],
    }),
  ],
});
