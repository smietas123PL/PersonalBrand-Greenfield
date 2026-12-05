'use client';
import Link from 'next/link';
import { languageSwitchPath, locales, t, type Locale } from '../../lib/i18n';
export function LocaleSwitch({locale,pathname,onNavigate}:{locale:Locale;pathname:string;onNavigate:()=>void}){
  return (
    <div className="overlay-preference-group" role="group" aria-label={t(locale,'nav.language')}>
      <p className="overlay-eyebrow">{t(locale,'nav.language')}</p>
      <div className="overlay-options">
        {locales.map(lang=><Link key={lang} lang={lang} hrefLang={lang} prefetch={false} className="overlay-option"
          href={languageSwitchPath(lang,pathname)} onClick={onNavigate} aria-current={lang===locale?'true':undefined}>{t(lang,'language.name')}</Link>)}
      </div>
    </div>
  );
}
