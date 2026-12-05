import { Button } from '../../components/ui/Button';
import { locales, localizePath, t } from '../../lib/i18n';

export const dynamic = 'force-static';
export default function LanguageEntry() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl place-content-center px-6 py-16 text-center">
      <h1 data-font-role="display" className="text-4xl sm:text-5xl">{t('en','home.title')}</h1>
      <p className="mt-5 text-lg">{t('en','language.choose')}</p>
      <p className="mt-2 text-lg" lang="pl">{t('pl','language.choose')}</p>
      <nav aria-label="Language / Język" className="mt-8 grid grid-cols-2 gap-3">
        {locales.map(locale => (
          <span key={locale} lang={locale}>
            <Button className="w-full" variant="secondary" href={localizePath(locale,'/')}>{t(locale,'language.name')}</Button>
          </span>
        ))}
      </nav>
      <p className="mt-8 text-sm" style={{color:'var(--muted)'}}>{t('en','home.pending')} <span aria-hidden="true">·</span> <span lang="pl">{t('pl','home.pending')}</span></p>
    </main>
  );
}
