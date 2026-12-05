import type { ReactNode } from 'react';

export function Section({ id, title, context, children }: {
  id: string;
  title: string;
  context?: 'cinematic' | 'editorial';
  children: ReactNode;
}) {
  const headingId = id + '-heading';
  return (
    <section id={id} aria-labelledby={headingId} data-context={context} className="ui-section">
      <h2 id={headingId} className="ui-section-heading" data-font-role="display">{title}</h2>
      {children}
    </section>
  );
}
