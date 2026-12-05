import { t, type Locale } from '../../lib/i18n';
import { routeFor } from '../../lib/routes';
import { Button } from '../../components/ui/Button';

/** The public index is intentionally empty until the later content-schema and publication gates.
 * Do not fabricate article/model cards or link to detail routes that do not exist yet. */
export function FeaturedContent({locale}:{locale:Locale}) {
  return (
    <section id="featured-content" className="home-featured" data-context="editorial" aria-labelledby="featured-heading">
      <div className="home-section-inner">
        <h2 id="featured-heading" data-font-role="display" className="home-section-title">{t(locale,'home.featured')}</h2>
        <div className="home-featured-empty">
          <p>{t(locale,'home.featuredEmpty')}</p>
          <div className="home-featured-actions">
            <Button href={routeFor(locale,'insights')} variant="secondary">{t(locale,'module.insights')}<span aria-hidden="true">↗</span></Button>
            <Button href={routeFor(locale,'frameworks')} variant="secondary">{t(locale,'module.frameworks')}<span aria-hidden="true">↗</span></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
