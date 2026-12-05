import Link from 'next/link';
import { t, type Locale } from '../../lib/i18n';
import { moduleIds, routeFor } from '../../lib/routes';

/** Native navigation to the nine canonical module landing pages. */
export function EcosystemExplorer({locale}:{locale:Locale}) {
  return (
    <nav id="ecosystem-explorer" className="home-explorer" data-context="cinematic" aria-labelledby="ecosystem-heading">
      <div className="home-section-inner">
        <h2 id="ecosystem-heading" data-font-role="display" className="home-section-title">{t(locale,'home.explorer')}</h2>
        <ol className="home-explorer-grid">
          {moduleIds.map((id,index)=>{
            const deferred=id==='projects'||id==='case-studies';
            return <li key={id}>
              <Link href={routeFor(locale,id)} prefetch={false} className="home-module-card"
                aria-labelledby={'explorer-title-'+id} aria-describedby={deferred?'explorer-status-'+id:undefined}>
                <span className="home-module-index" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
                <span id={'explorer-title-'+id} data-font-role="display" className="home-module-title">{t(locale,'module.'+id)}</span>
                {deferred && <span id={'explorer-status-'+id} data-module-status className="home-module-status">{t(locale,'module.comingSoon')}</span>}
                <span className="home-module-arrow" aria-hidden="true">↗</span>
              </Link>
            </li>;
          })}
        </ol>
      </div>
    </nav>
  );
}
