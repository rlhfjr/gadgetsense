import type { MetadataRoute } from 'next';
import { CATEGORY_SLUGS } from '@/data/categories';
import { getAllArticles } from '@/lib/cms';
import { getSiteUrl } from '@/lib/site';

const STATIC_ROUTES: ReadonlyArray<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { path: '', changeFrequency: 'daily', priority: 1 },
  { path: '/tentang', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/disclaimer', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/kebijakan-privasi', changeFrequency: 'monthly', priority: 0.4 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const articles = await getAllArticles();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path || '/'}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = CATEGORY_SLUGS.map((slug) => ({
    url: `${siteUrl}/kategori/${slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const articleEntries: MetadataRoute.Sitemap = articles.map((article) => {
    const parsedDate = new Date(article.updatedAt);
    return {
      url: `${siteUrl}/artikel/${encodeURIComponent(article.slug)}`,
      ...(Number.isNaN(parsedDate.getTime()) ? {} : { lastModified: parsedDate }),
      changeFrequency: 'weekly',
      priority: 0.9,
    };
  });

  return [...staticEntries, ...categoryEntries, ...articleEntries];
}
