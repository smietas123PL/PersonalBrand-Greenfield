import en from '../../content/home/en.json';
import pl from '../../content/home/pl.json';
import { type Locale } from '../../lib/i18n';
import { routeFor } from '../../lib/routes';
import { Button } from '../../components/ui/Button';
import { MotionReveal } from '../../components/ui/MotionReveal';
import { Monogram } from '../../components/brand/Monogram';

const copy = { en, pl };

/** Neutral preview-only identity. No personal portrait or unapproved profile claims. */
export function Hero({locale}:{locale:Locale}) {
  const text=copy[locale];
  return (
    <section className="home-hero" data-context="cinematic" aria-labelledby="home-hero-title">
      <div className="home-hero-inner">
        <div className="home-hero-copy">
          <MotionReveal>
            <p className="home-hero-eyebrow">{text.identity}</p>
            <h1 id="home-hero-title" data-font-role="display" className="home-hero-title">{text.title}</h1>
            <p className="home-hero-status">{text.status}</p>
            <div className="home-hero-actions">
              <Button href="#ecosystem-explorer" variant="primary">{text.explore}<span aria-hidden="true">↓</span></Button>
              <Button href={routeFor(locale,'about')} variant="secondary">{text.about}<span aria-hidden="true">↗</span></Button>
            </div>
          </MotionReveal>
        </div>
        <div className="home-hero-art" aria-hidden="true">
          <svg className="home-hero-orbit" viewBox="0 0 480 480" width="480" height="480" fill="none" focusable="false">
            <g stroke="currentColor">
              <circle cx="240" cy="240" r="205" strokeWidth="1" opacity=".24"/>
              <circle cx="240" cy="240" r="167" strokeWidth="1" opacity=".44"/>
              <circle cx="240" cy="240" r="124" strokeWidth="1" opacity=".24"/>
              <path d="M240 12V468M12 240H468" opacity=".16"/>
              <ellipse cx="240" cy="240" rx="208" ry="92" transform="rotate(-35 240 240)" strokeWidth="1.5" opacity=".66"/>
              <ellipse cx="240" cy="240" rx="208" ry="92" transform="rotate(35 240 240)" strokeWidth="1" opacity=".33"/>
            </g>
            <g fill="currentColor"><circle cx="240" cy="35" r="3"/><circle cx="445" cy="240" r="3"/></g>
          </svg>
          <div className="home-hero-mark"><Monogram /></div>
        </div>
      </div>
    </section>
  );
}
