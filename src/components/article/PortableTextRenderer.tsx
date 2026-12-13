import { Fragment } from 'react';
import { ProductVerdictCard } from '@/components/affiliate/ProductVerdictCard';
import { SpecComparisonTable } from '@/components/comparison/SpecComparisonTable';
import type { ArticleBlock } from '@/lib/cms';
import { getAffiliateProductsByIds } from '@/lib/products';

interface PortableTextRendererProps {
  blocks: readonly ArticleBlock[];
  featuredProductIds: readonly string[];
}

function filterValidIds(productIds: readonly string[], validSet: ReadonlySet<string>): string[] {
  const validIds: string[] = [];
  for (const id of new Set(productIds)) {
    if (validSet.has(id)) {
      validIds.push(id);
    }
  }
  return validIds;
}

function InlineAffiliateCards({
  productIds,
  validSet,
  note,
}: {
  productIds: readonly string[];
  validSet: ReadonlySet<string>;
  note?: string;
}) {
  const validProductIds = filterValidIds(productIds, validSet);
  if (validProductIds.length === 0) return null;

  return (
    <div className="not-prose my-6 space-y-3">
      {note && <p className="text-sm font-medium text-neutral-700">{note}</p>}
      <div className={`grid gap-4 ${validProductIds.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {validProductIds.map((id) => (
          <ProductVerdictCard key={id} productId={id} />
        ))}
      </div>
    </div>
  );
}

function findSecondH2Index(blocks: readonly ArticleBlock[]): number {
  let count = 0;
  return blocks.findIndex((block) => {
    if (block.type !== 'h2') return false;
    count += 1;
    return count === 2;
  });
}

function collectReferencedProductIds(
  blocks: readonly ArticleBlock[],
  featuredProductIds: readonly string[],
): string[] {
  const ids = new Set<string>(featuredProductIds);
  for (const block of blocks) {
    if (
      block.type === 'affiliateCta' ||
      block.type === 'affiliateButtonBlock' ||
      block.type === 'productSpotlightBlock'
    ) {
      ids.add(block.productId);
    } else if (block.type === 'specComparisonBlock') {
      for (const id of block.productIds) {
        ids.add(id);
      }
    }
  }
  return Array.from(ids);
}

export async function PortableTextRenderer({
  blocks,
  featuredProductIds,
}: PortableTextRendererProps) {
  const referencedIds = collectReferencedProductIds(blocks, featuredProductIds);
  const resolvedProducts = await getAffiliateProductsByIds(referencedIds);
  const validSet = new Set(resolvedProducts.map((product) => product.id));

  const hasManualCta = blocks.some(
    (block) =>
      block.type === 'affiliateCta' ||
      block.type === 'affiliateButtonBlock' ||
      block.type === 'productSpotlightBlock',
  );
  const autoCtaIndex = hasManualCta ? -1 : findSecondH2Index(blocks);

  return (
    <div className="prose prose-neutral max-w-none prose-headings:scroll-mt-20 prose-headings:font-semibold prose-headings:tracking-tight prose-a:text-neutral-900 prose-a:underline-offset-4">
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <Fragment key={`h2-${index}`}>
              <h2>{block.text}</h2>
              {index === autoCtaIndex && (
                <InlineAffiliateCards productIds={featuredProductIds} validSet={validSet} />
              )}
            </Fragment>
          );
        }

        if (block.type === 'h3') {
          return <h3 key={`h3-${index}`}>{block.text}</h3>;
        }

        if (block.type === 'p') {
          return <p key={`p-${index}`}>{block.text}</p>;
        }

        if (block.type === 'ul') {
          return (
            <ul key={`ul-${index}`}>
              {block.items.map((item, itemIdx) => (
                <li key={`li-${index}-${itemIdx}`}>{item}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'affiliateCta' || block.type === 'affiliateButtonBlock') {
          return (
            <InlineAffiliateCards
              key={`cta-${index}`}
              productIds={[block.productId]}
              validSet={validSet}
              note={block.note}
            />
          );
        }

        if (block.type === 'specComparisonBlock') {
          const validProductIds = filterValidIds(block.productIds, validSet);
          if (validProductIds.length < 2) return null;

          return (
            <div key={`spec-${index}`} className="not-prose my-6 space-y-3">
              {block.title && (
                <h3 className="text-base font-semibold text-neutral-900">{block.title}</h3>
              )}
              <SpecComparisonTable productIds={validProductIds} />
            </div>
          );
        }

        if (block.type === 'productSpotlightBlock') {
          if (!validSet.has(block.productId)) return null;

          return (
            <div
              key={`spotlight-${index}`}
              className="not-prose my-6 space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4"
            >
              {block.badge && (
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
                  {block.badge}
                </p>
              )}
              {block.summary && <p className="text-sm text-neutral-700">{block.summary}</p>}
              <ProductVerdictCard productId={block.productId} />
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
