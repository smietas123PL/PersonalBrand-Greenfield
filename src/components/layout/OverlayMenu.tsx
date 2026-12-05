'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { Wordmark } from '../brand/Wordmark';
import { DEFAULT_THEME, type Theme } from '../theme/types';
import { isLocale, localizePath, locales, t, type Locale } from '../../lib/i18n';
import { isModuleId, moduleIds, routeFor } from '../../lib/routes';

const themes: readonly Theme[] = ['adaptive','light','dark'];
const subscribe = () => () => {};
const hydratedSnapshot = () => true;
const serverSnapshot = () => false;

function currentTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return themes.find(theme => theme === value) ?? DEFAULT_THEME;
}

/** Only established routes have an equivalent at this stage. Content-ID mapping follows in TASK-02-04. */
function languageHref(locale: Locale, pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 2 && isLocale(parts[0]) && isModuleId(parts[1])) return routeFor(locale,parts[1]);
  return localizePath(locale,'/');
}

export function OverlayMenu({locale,open,onClose,pathname}: {
  locale: Locale; open: boolean; onClose: () => void; pathname: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [theme,setTheme] = useState<Theme>(() => typeof document === 'undefined' ? DEFAULT_THEME : currentTheme());

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const root = document.documentElement;
    const priorFocus = document.activeElement;
    const hadLock = root.classList.contains('overlay-scroll-lock');
    dialog.showModal();
    root.classList.add('overlay-scroll-lock');
    closeRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      if (!hadLock) root.classList.remove('overlay-scroll-lock');
      if (priorFocus instanceof HTMLElement && priorFocus.isConnected) priorFocus.focus({preventScroll:true});
    };
  },[open]);

  function trapTab(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'));
    const first = items[0], last = items.at(-1);
    if (!first || !last) { event.preventDefault(); return; }
    const active = document.activeElement;
    if (!event.currentTarget.contains(active) || (event.shiftKey && active === first) || (!event.shiftKey && active === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  // Synchronize the temporary preference outside render and event logic.
  useEffect(() => {
    if (open) document.documentElement.setAttribute('data-theme', theme);
  },[open,theme]);

  function applyTheme(value: Theme) {
    setTheme(value);
  }

  return (
    <dialog ref={dialogRef} id="cinematic-overlay" className="cinematic-overlay" data-context="cinematic"
      aria-labelledby="overlay-title" aria-modal="true" onKeyDown={trapTab}
      onCancel={event=>{event.preventDefault();onClose();}}>
      <div className="overlay-inner">
        <div className="overlay-top">
          <Wordmark locale={locale} />
          <button ref={closeRef} type="button" className="ui-button ui-button--secondary overlay-close" onClick={onClose} aria-label={t(locale,'nav.closeMenu')}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="overlay-intro">
          <p className="overlay-eyebrow">{t(locale,'nav.explore')}</p>
          <h2 id="overlay-title" data-font-role="display">{t(locale,'nav.menu')}</h2>
        </div>
        <nav aria-label={t(locale,'nav.modules')} className="overlay-navigation">
          <ol className="overlay-module-grid">
            {moduleIds.map((id,index)=>{
              const href=routeFor(locale,id);
              return <li key={id}><Link prefetch={false} href={href} onClick={onClose} aria-current={pathname===href?'page':undefined} className="overlay-module-link">
                <span aria-hidden="true" className="overlay-index">{String(index+1).padStart(2,'0')}</span>
                <span data-font-role="display">{t(locale,'module.'+id)}</span>
                <span aria-hidden="true" className="overlay-arrow">↗</span>
              </Link></li>;
            })}
          </ol>
        </nav>
        <div className="overlay-preferences">
          <div className="overlay-preference-group" role="group" aria-label={t(locale,'nav.language')}>
            <p className="overlay-eyebrow">{t(locale,'nav.language')}</p>
            <div className="overlay-options">
              {locales.map(lang=><Link key={lang} lang={lang} hrefLang={lang} prefetch={false} className="overlay-option" href={languageHref(lang,pathname)} onClick={onClose} aria-current={lang===locale?'true':undefined}>{t(lang,'language.name')}</Link>)}
            </div>
          </div>
          <div className="overlay-preference-group" role="group" aria-label={t(locale,'nav.theme')}>
            <p className="overlay-eyebrow">{t(locale,'nav.theme')}</p>
            <div className="overlay-options">
              {themes.map(value=><button key={value} type="button" className="overlay-option" aria-pressed={theme===value} onClick={()=>applyTheme(value)}>{t(locale,'theme.'+value)}</button>)}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function InteractiveMenu({locale,pathname}: {locale:Locale; pathname:string}) {
  const [open,setOpen]=useState(false);
  const [themeAtOpen,setThemeAtOpen]=useState<Theme>(DEFAULT_THEME);
  const [instance,setInstance]=useState(0);
  const close=useCallback(()=>setOpen(false),[]);
  function launch() {
    setThemeAtOpen(currentTheme());
    setInstance(n=>n+1);
    setOpen(true);
  }
  return (
    <>
      <button id="overlay-menu-trigger" type="button" className="ui-button ui-button--secondary overlay-trigger" aria-haspopup="dialog" aria-controls="cinematic-overlay" aria-expanded={open} onClick={launch}>
        <span>{t(locale,'nav.menu')}</span><span className="overlay-trigger-icon" aria-hidden="true"/>
      </button>
      <OverlayMenu key={instance+':'+themeAtOpen} locale={locale} open={open} onClose={close} pathname={pathname}/>
    </>
  );
}

/** Server HTML offers a real anchor, including when JavaScript is unavailable. */
export function MenuLauncher({locale}: {locale:Locale}) {
  const hydrated=useSyncExternalStore(subscribe,hydratedSnapshot,serverSnapshot);
  const pathname=usePathname() ?? localizePath(locale,'/');
  if(!hydrated) return <a className="shell-explore ui-button ui-button--secondary" href="#module-navigation">{t(locale,'nav.explore')}</a>;
  return <InteractiveMenu key={pathname} locale={locale} pathname={pathname}/>;
}
