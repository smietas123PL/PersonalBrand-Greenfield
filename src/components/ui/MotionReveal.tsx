import type { ReactNode } from 'react';

/** Decorative entry only. Content is present and readable before and without JS. */
export function MotionReveal({ children }: { children: ReactNode }) {
  return <div className="ui-reveal">{children}</div>;
}
