import { t, localizePath, type Locale } from '../../lib/i18n';
import type { ModuleId } from '../../lib/routes';
import { Button } from '../ui/Button';

export function ModulePlaceholder({locale,id}: {locale:Locale; id:ModuleId}) {
  const comingSoon = id === 'projects' || id === 'case-studies';
  return (
    <main id="main-content" tabIndex={-1} className="shell-main shell-module" data-context={id === 'insights' ? 'editorial' : 'cinematic'}>
      <div className="shell-module-inner">
        <h1 className="shell-module-title" data-font-role="display">{t(locale,'module.'+id)}</h1>
        <p className="shell-status">{t(locale,comingSoon ? 'module.comingSoon' : 'home.pending')}</p>
        <Button href={localizePath(locale,'/')} variant="secondary">{t(locale,'nav.home')}</Button>
      </div>
    </main>
  );
}
