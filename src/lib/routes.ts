import { isLocale, localizePath, type Locale } from './i18n';

export const moduleIds = ['about','experience','expertise','projects','case-studies','insights','frameworks','vision','connect'] as const;
export type ModuleId = typeof moduleIds[number];

export function isModuleId(value: string): value is ModuleId {
  return moduleIds.some(id => id === value);
}
/** Reserved explicit pages take precedence; never generate duplicate paths. */
export const dynamicModuleIds = moduleIds.filter(id => id !== 'insights' && id !== 'frameworks');

export function routeFor(locale: Locale, id: ModuleId): string {
  if (!isLocale(locale) || !isModuleId(id)) throw new Error('Unsupported module route');
  return localizePath(locale, '/' + id);
}
