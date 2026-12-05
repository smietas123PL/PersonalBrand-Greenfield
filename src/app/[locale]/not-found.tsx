import { Button } from '../../components/ui/Button';
import { t } from '../../lib/i18n';

/** No locale parameters are available in a Next not-found boundary. Both languages remain accessible. */
export default function NotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="shell-main shell-module">
      <div className="shell-module-inner">
        <h1 className="shell-module-title" data-font-role="display"><span lang="en">{t('en','error.notFound')}</span> / <span lang="pl">{t('pl','error.notFound')}</span></h1>
        <p className="shell-status">404</p>
        <Button href="/" variant="secondary"><span lang="en">{t('en','error.back')}</span> / <span lang="pl">{t('pl','error.back')}</span></Button>
      </div>
    </main>
  );
}
