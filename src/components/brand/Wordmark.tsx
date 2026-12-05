import { Monogram } from './Monogram';

/** The brand name stays the same in both locales; supporting copy is localized. */
export function Wordmark({ locale }: { locale: 'en' | 'pl' }) {
  return (
    <span className="brand-wordmark" lang={locale}>
      <Monogram />
      <span className="brand-wordmark-copy">
        <span className="brand-wordmark-name">Beyond Technology</span>
        <span className="brand-wordmark-caption">{locale === 'pl' ? 'Marka osobista' : 'Personal brand'}</span>
      </span>
    </span>
  );
}
