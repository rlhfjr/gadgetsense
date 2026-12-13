import { revalidatePath, revalidateTag } from 'next/cache';
import { CATEGORY_SLUGS } from '@/data/categories';
import type { GadgetCategory } from '@/types/gadget';

interface RevalidatePublicOptions {
  slugs?: readonly string[];
  categories?: readonly GadgetCategory[];
  productIds?: readonly string[];
}

export function revalidatePublicContent(options: RevalidatePublicOptions = {}): void {
  const slugs = Array.from(new Set(options.slugs ?? [])).filter(Boolean);
  const categories = Array.from(new Set(options.categories ?? []));
  const productIds = Array.from(new Set(options.productIds ?? [])).filter(Boolean);

  revalidateTag('articles', 'max');
  revalidateTag('products', 'max');

  if (slugs.length > 0) {
    for (const slug of slugs) {
      const articleTag = `article:${slug}`;
      if (articleTag.length <= 256) {
        revalidateTag(articleTag, 'max');
      }
      revalidatePath(`/artikel/${slug}`);
    }
  } else {
    revalidatePath('/artikel/[slug]', 'page');
  }

  if (categories.length > 0) {
    for (const category of categories) {
      revalidateTag(`category:${category}`, 'max');
      revalidateTag(`products:${category}`, 'max');
      revalidatePath(`/kategori/${category}`);
    }
  } else {
    for (const catSlug of CATEGORY_SLUGS) {
      revalidateTag(`category:${catSlug}`, 'max');
      revalidateTag(`products:${catSlug}`, 'max');
      revalidatePath(`/kategori/${catSlug}`);
    }
  }

  for (const productId of productIds) {
    const productTag = `product:${productId}`;
    if (productTag.length <= 256) {
      revalidateTag(productTag, 'max');
    }
  }

  revalidatePath('/');
  revalidatePath('/sitemap.xml');
}
