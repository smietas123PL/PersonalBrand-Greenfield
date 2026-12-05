import en from '../content/ui/en.json';
import pl from '../content/ui/pl.json';
import publicIndex from '../content/index.json';
import { isModuleId } from './module-ids';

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

/** Narrow, read-only routing view. Full content schemas are introduced in IMP-04. */
export type RouteContent = Readonly<{
  id: string;
  locale: string;
  slug: string;
  status: string;
  approval?: Readonly<{publicRepoAllowed: boolean}>;
}>;
export type RouteContentIndex = Readonly<{
  articles: readonly RouteContent[];
  frameworks: readonly RouteContent[];
}>;
const sections = ['insights','frameworks'] as const;
type ContentSection = typeof sections[number];
const safeSegment = (s:string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
function eligible(entry:RouteContent):boolean {
  return isLocale(entry.locale) && safeSegment(entry.id) && entry.id!=='home' && !isModuleId(entry.id) &&
    safeSegment(entry.slug) && (entry.status==='approved'||entry.status==='published') &&
    entry.approval?.publicRepoAllowed===true;
}
function entries(index:RouteContentIndex) {
  return [
    ...index.articles.map(entry=>({entry,section:'insights' as const})),
    ...index.frameworks.map(entry=>({entry,section:'frameworks' as const})),
  ];
}
/** Stable identity, never inferred from translated slugs. Ambiguous targets fail closed. */
export function equivalentPath(locale:string, contentId:string, index:RouteContentIndex=publicIndex):string|null {
  if(!isLocale(locale)) return null;
  if(contentId==='home') return localizePath(locale,'/');
  if(isModuleId(contentId)) return localizePath(locale,contentId);
  if(!safeSegment(contentId)) return null;
  const all=entries(index);
  const same=all.filter(x=>x.entry.id===contentId);
  if(new Set(same.map(x=>x.section)).size!==1) return null;
  const candidates=same.filter(x=>x.entry.locale===locale);
  if(candidates.length!==1||!eligible(candidates[0].entry)) return null;
  const {entry,section}=candidates[0];
  if(all.filter(x=>x.section===section&&x.entry.locale===locale&&x.entry.slug===entry.slug).length!==1) return null;
  return localizePath(locale,section+'/'+entry.slug);
}
/** The URL is authoritative; unknown or unavailable equivalents use an existing landing page. */
export function languageSwitchPath(locale:Locale, pathname:string,index:RouteContentIndex=publicIndex):string {
  const fallback=localizePath(locale,'/');
  if(!pathname.startsWith('/')) return fallback;
  const parts=pathname.slice(1).split('/');
  if(parts.some(part=>!safeSegment(part))||!isLocale(parts[0])) return fallback;
  if(parts.length===1) return fallback;
  if(parts.length===2) return isModuleId(parts[1])?localizePath(locale,parts[1]):fallback;
  if(parts.length!==3||!sections.some(section=>section===parts[1])) return fallback;
  const section=parts[1] as ContentSection;
  const sectionPath=localizePath(locale,section);
  const matches=entries(index).filter(x=>x.section===section&&x.entry.locale===parts[0]&&x.entry.slug===parts[2]);
  if(matches.length!==1||!eligible(matches[0].entry)) return sectionPath;
  return equivalentPath(locale,matches[0].entry.id,index)??sectionPath;
}
