'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      const raf = window.requestAnimationFrame(() => setIsShown(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && (entry.isIntersecting || entry.boundingClientRect.top < 0)) {
          setIsShown(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isShown };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Jeda muncul dalam milidetik untuk efek stagger halus. */
  delay?: number;
}

/** Pembungkus scroll-reveal dengan transisi halus ala editorial. */
export function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const { ref, isShown } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`curtain-item ${isShown ? 'is-shown' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/** Varian `<li>` dari Reveal untuk daftar/grid artikel yang semantik. */
export function RevealListItem({ children, className = '', delay = 0 }: RevealProps) {
  const { ref, isShown } = useScrollReveal<HTMLLIElement>();

  return (
    <li
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`curtain-item ${isShown ? 'is-shown' : ''} ${className}`}
    >
      {children}
    </li>
  );
}
