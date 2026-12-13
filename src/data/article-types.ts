export type ArticleType = 'review' | 'comparison' | 'guide';

export const ARTICLE_TYPE_LABEL: Record<ArticleType, string> = {
  review: 'Ulasan',
  comparison: 'Perbandingan',
  guide: 'Panduan Beli',
};
