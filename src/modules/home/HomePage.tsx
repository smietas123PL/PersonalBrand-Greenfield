import { type Locale } from '../../lib/i18n';
import { Hero } from './Hero';
import { EcosystemExplorer } from './EcosystemExplorer';
import { FeaturedContent } from './FeaturedContent';

export function HomePage({locale}:{locale:Locale}) {
  return <main id="main-content" tabIndex={-1} className="shell-main">
    <Hero locale={locale}/>
    <EcosystemExplorer locale={locale}/>
    <FeaturedContent locale={locale}/>
  </main>;
}
