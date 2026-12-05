import type { SVGProps } from 'react';

/** Original geometric GC mark. A supplied title makes it informative. */
export function Monogram({ title }: { title?: string }) {
  const name = title?.trim();
  const accessibility: SVGProps<SVGSVGElement> = name
    ? { role: 'img', 'aria-label': name }
    : { 'aria-hidden': true };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="brand-monogram" viewBox="0 0 76 64" width="76" height="64"
      fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="square" strokeLinejoin="round" focusable="false" {...accessibility}>
      <path d="M32 15H22C12 15 6 22 6 32S12 49 22 49H32V33H23" />
      <path d="M69 15H56C46 15 40 22 40 32S46 49 56 49H69" />
    </svg>
  );
}
