import type { ReactNode } from 'react';

/** Neutral content container: no implicit click target or landmark. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={['ui-card', className].filter(Boolean).join(' ')}>{children}</div>;
}
