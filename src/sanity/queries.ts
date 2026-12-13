export const ARTICLE_FIELDS_PROJECTION = `{
  "slug": slug.current,
  title,
  articleType,
  category,
  excerpt,
  "featuredProductIds": coalesce(featuredProductIds, []),
  publishedAt,
  updatedAt,
  "pros": coalesce(pros, []),
  "cons": coalesce(cons, []),
  "body": coalesce(body, [])
}`;

export const ALL_ARTICLES_QUERY = `*[_type == "article" && defined(slug.current)] | order(publishedAt desc) ${ARTICLE_FIELDS_PROJECTION}`;

export const ARTICLE_BY_SLUG_QUERY = `*[_type == "article" && slug.current == $slug][0] ${ARTICLE_FIELDS_PROJECTION}`;

export const ARTICLES_BY_CATEGORY_QUERY = `*[_type == "article" && category == $category && defined(slug.current)] | order(publishedAt desc) ${ARTICLE_FIELDS_PROJECTION}`;
