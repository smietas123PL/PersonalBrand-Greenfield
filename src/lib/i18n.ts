import en from '../content/ui/en.json';
import pl from '../content/ui/pl.json';

export const locales = ['en', 'pl'] as const;
export type Locale = typeof locales[number];
const dictionaries: Record<Locale, Readonly<Record<string, string>>> = { en, pl };

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'pl';
}

/** Accept only canonical internal route segments. Replace an existing locale prefix. */
export function localizePath(locale: Locale, route: string): string {
  if (!isLocale(locale)) throw new Error('Unsupported locale');
  if (route === '' || route === '/') return '/' + locale;
  const path = route.startsWith('/') ? route.slice(1) : route;
  const segments = path.split('/');
  if (segments.some(segment => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(segment))) {
    throw new Error('Invalid internal route');
  }
  if (isLocale(segments[0])) segments.shift();
  return '/' + [locale, ...segments].join('/');
}

/** A missing key falls back to English, then to the visible key, never a prototype property. */
export function t(locale: Locale, key: string): string {
  if (!isLocale(locale)) throw new Error('Unsupported locale');
  const dictionary = dictionaries[locale];
  if (Object.hasOwn(dictionary, key)) return dictionary[key];
  return Object.hasOwn(dictionaries.en, key) ? dictionaries.en[key] : key;
}
