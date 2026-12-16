import { Fragment } from 'react';
import { ExternalLink } from 'lucide-react';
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
    <div className="not-prose my-7 space-y-3">
      {note && <p className="text-sm font-medium text-[#52504A]">{note}</p>}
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
    <div className="prose prose-neutral max-w-none prose-headings:scroll-mt-24 prose-headings:font-bold prose-headings:tracking-[-0.025em] prose-headings:text-[#111110] prose-h2:border-b prose-h2:border-[#111110]/10 prose-h2:pb-2.5 prose-p:leading-[1.8] prose-p:text-[#3F3D39] prose-li:leading-[1.75] prose-li:text-[#3F3D39] prose-strong:text-[#111110] prose-a:text-[#111110] prose-a:underline prose-a:decoration-[#111110]/30 prose-a:underline-offset-4 hover:prose-a:decoration-[#111110]">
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

        if (block.type === 'image') {
          return (
            <figure key={`img-${index}`} className="not-prose my-7">
              <div className="overflow-hidden rounded-2xl border border-[#111110]/10 bg-[#EAE9E4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.url}
                  alt={block.alt ?? ''}
                  loading="lazy"
                  className="max-h-[480px] w-full object-cover"
                />
              </div>
              {block.alt && (
                <figcaption className="mt-2.5 text-center font-mono text-xs text-[#66645E]">
                  {block.alt}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.type === 'customButton') {
          const isExternal = /^https?:\/\//i.test(block.url);
          const styleClass =
            block.style === 'outline'
              ? 'border border-[#111110]/15 bg-white text-[#111110] hover:border-[#111110] hover:bg-[#F1F0EC]'
              : 'bg-[#111110] text-[#F7F7F5] hover:opacity-85';

          return (
            <div key={`btn-${index}`} className="not-prose my-6">
              <a
                href={block.url}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer nofollow' : undefined}
                className={`group/btn inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all duration-300 active:scale-[0.98] sm:w-auto ${styleClass}`}
              >
                <span>{block.label}</span>
                {isExternal && (
                  <ExternalLink
                    className="size-4 shrink-0 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                    aria-hidden="true"
                  />
                )}
              </a>
            </div>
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
            <div key={`spec-${index}`} className="not-prose my-7 space-y-3">
              {block.title && (
                <h3 className="text-base font-bold tracking-[-0.015em] text-[#111110]">
                  {block.title}
                </h3>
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
              className="not-prose my-7 space-y-3 rounded-3xl border border-[#111110]/10 bg-[#F1F0EC] p-5 sm:p-6"
            >
              {block.badge && (
                <p className="inline-block rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111110]">
                  {block.badge}
                </p>
              )}
              {block.summary && (
                <p className="text-sm leading-relaxed text-[#52504A]">{block.summary}</p>
              )}
              <ProductVerdictCard productId={block.productId} />
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
