import Link from 'next/link';
import { t, type Locale } from '../../lib/i18n';
import { moduleIds, routeFor } from '../../lib/routes';

export function Footer({locale}: {locale: Locale}) {
  return (
    <footer className="shell-footer">
      <div className="shell-footer-inner">
        <nav id="module-navigation" aria-label={t(locale,'nav.modules')}>
          <p className="shell-footer-label">{t(locale,'nav.modules')}</p>
          <ul className="shell-module-list">
            {moduleIds.map(id => (
              <li key={id}><Link prefetch={false} href={routeFor(locale,id)}>{t(locale,'module.'+id)}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="shell-footer-bottom">
          <span>Beyond Technology</span>
          <Link prefetch={false} href="/">{t(locale,'language.back')}</Link>
        </div>
      </div>
    </footer>
  );
}
