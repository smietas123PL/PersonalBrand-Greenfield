import Link from 'next/link';
import { Wordmark } from '../brand/Wordmark';
import { MenuLauncher } from './OverlayMenu';
import { localizePath, t, type Locale } from '../../lib/i18n';

export function Header({locale}: {locale: Locale}) {
  return (
    <header className="shell-header">
      <a className="shell-skip" href="#main-content">{t(locale,'nav.skip')}</a>
      <div className="shell-header-inner">
        <Link prefetch={false} href={localizePath(locale,'/')} aria-label={t(locale,'nav.home')} className="shell-brand">
          <Wordmark locale={locale} />
        </Link>
        <MenuLauncher locale={locale} />
      </div>
    </header>
  );
}
