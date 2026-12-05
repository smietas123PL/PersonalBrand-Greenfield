import Link from 'next/link';
import { Wordmark } from '../brand/Wordmark';
import { localizePath, t, type Locale } from '../../lib/i18n';

export function Header({locale}: {locale: Locale}) {
  return (
    <header className="shell-header">
      <a className="shell-skip" href="#main-content">{t(locale,'nav.skip')}</a>
      <div className="shell-header-inner">
        <Link prefetch={false} href={localizePath(locale,'/')} aria-label={t(locale,'nav.home')} className="shell-brand">
          <Wordmark locale={locale} />
        </Link>
        {/* A working native navigation shortcut until the cinematic overlay is implemented. */}
        <a className="shell-explore ui-button ui-button--secondary" href="#module-navigation">{t(locale,'nav.explore')}</a>
      </div>
    </header>
  );
}
