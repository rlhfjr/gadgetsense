import Image from 'next/image';

const CONFIGURED_IMAGE_HOSTS = new Set(['vllapkmwkmxqxoqdrgbe.supabase.co']);

function isConfiguredNextImageHost(src: string): boolean {
  try {
    const parsed = new URL(src);
    return CONFIGURED_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return src.startsWith('/');
  }
}

interface ArticleImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function ArticleImage({
  src,
  alt,
  sizes,
  priority = false,
  className = '',
}: ArticleImageProps) {
  if (isConfiguredNextImageHost(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
