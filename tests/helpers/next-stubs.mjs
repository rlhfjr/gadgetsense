import { createElement } from 'react';

export class NextNotFoundError extends Error {
  constructor() {
    super('NEXT_HTTP_ERROR_FALLBACK;404');
    this.name = 'NextNotFoundError';
    this.digest = 'NEXT_HTTP_ERROR_FALLBACK;404';
  }
}

export function createNextStubs() {
  const cacheTagCalls = [];
  const revalidateTagCalls = [];
  const revalidatePathCalls = [];

  const reset = () => {
    cacheTagCalls.length = 0;
    revalidateTagCalls.length = 0;
    revalidatePathCalls.length = 0;
  };

  function Link({ href, children, ...rest }) {
    const resolvedHref =
      typeof href === 'string'
        ? href
        : href && typeof href === 'object' && 'pathname' in href
          ? String(href.pathname)
          : String(href ?? '');
    return createElement('a', { href: resolvedHref, ...rest }, children);
  }

  return {
    cacheTagCalls,
    revalidateTagCalls,
    revalidatePathCalls,
    reset,
    stubs: {
      'next/cache': {
        cacheTag: (...tags) => {
          cacheTagCalls.push(tags);
        },
        revalidateTag: (tag, profile) => {
          revalidateTagCalls.push([tag, profile]);
        },
        revalidatePath: (targetPath, type) => {
          revalidatePathCalls.push([targetPath, type]);
        },
      },
      'next/navigation': {
        notFound: () => {
          throw new NextNotFoundError();
        },
      },
      'next/server': {
        NextResponse: {
          json: (data, init) => Response.json(data, init),
        },
      },
      'next/link': {
        __esModule: true,
        default: Link,
      },
    },
  };
}
