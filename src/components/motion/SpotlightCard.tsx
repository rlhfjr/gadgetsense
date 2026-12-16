'use client';

import type { MouseEvent, ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'light' | 'dark';
}

/**
 * Kartu editorial dengan efek spotlight radial tipis mengikuti posisi kursor.
 * Tanpa hook sehingga aman dipakai di dalam Server Components maupun unit test.
 */
export function SpotlightCard({
  children,
  className = '',
  variant = 'light',
}: SpotlightCardProps) {
  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--y', `${event.clientY - rect.top}px`);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${variant === 'dark' ? 'dark' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
