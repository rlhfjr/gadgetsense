export interface SanityFieldDefinition {
  name: string;
  title: string;
  type: string;
  description?: string;
  options?: Record<string, unknown>;
  of?: ReadonlyArray<Record<string, unknown>>;
  fields?: ReadonlyArray<SanityFieldDefinition>;
  validation?: (rule: { required: () => unknown }) => unknown;
}

export interface SanityDocumentSchema {
  name: string;
  title: string;
  type: 'document';
  fields: ReadonlyArray<SanityFieldDefinition>;
}

export const articleSchema: SanityDocumentSchema = {
  name: 'article',
  title: 'Artikel',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Judul Artikel',
      type: 'string',
      validation: (rule) => rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug URL',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    },
    {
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
    },
    {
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
    },
    {
      name: 'excerpt',
      title: 'Ringkasan',
      type: 'text',
      validation: (rule) => rule.required(),
    },
    {
      name: 'featuredProductIds',
      title: 'ID Produk Utama',
      description: 'Gunakan ID produk dari katalog terpusat AFFILIATE_PRODUCTS.',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'publishedAt',
      title: 'Tanggal Terbit',
      type: 'date',
      validation: (rule) => rule.required(),
    },
    {
      name: 'updatedAt',
      title: 'Tanggal Diperbarui',
      type: 'date',
      validation: (rule) => rule.required(),
    },
    {
      name: 'pros',
      title: 'Kelebihan',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'cons',
      title: 'Kekurangan',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'body',
      title: 'Isi Artikel',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Paragraf', value: 'normal' },
            { title: 'Subjudul H2', value: 'h2' },
            { title: 'Subjudul H3', value: 'h3' },
          ],
          lists: [{ title: 'Poin', value: 'bullet' }],
        },
        {
          type: 'object',
          name: 'affiliateButtonBlock',
          title: 'Blok Tombol Affiliate',
          fields: [
            {
              name: 'productId',
              title: 'ID Produk (AFFILIATE_PRODUCTS)',
              type: 'string',
            },
            {
              name: 'note',
              title: 'Catatan Singkat (Opsional)',
              type: 'string',
            },
          ],
        },
        {
          type: 'object',
          name: 'specComparisonBlock',
          title: 'Blok Tabel Perbandingan Spesifikasi',
          fields: [
            {
              name: 'title',
              title: 'Judul Tabel (Opsional)',
              type: 'string',
            },
            {
              name: 'productIds',
              title: 'Daftar ID Produk (2–4 produk)',
              type: 'array',
              of: [{ type: 'string' }],
            },
          ],
        },
        {
          type: 'object',
          name: 'productSpotlightBlock',
          title: 'Blok Sorotan Produk',
          fields: [
            {
              name: 'productId',
              title: 'ID Produk (AFFILIATE_PRODUCTS)',
              type: 'string',
            },
            {
              name: 'badge',
              title: 'Label Sorotan (mis. Pilihan Redaksi)',
              type: 'string',
            },
            {
              name: 'summary',
              title: 'Alasan Singkat',
              type: 'text',
            },
          ],
        },
      ],
    },
  ],
};
