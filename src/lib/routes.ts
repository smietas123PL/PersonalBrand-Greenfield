import { isLocale, localizePath, type Locale } from './i18n';

import { moduleIds, isModuleId, type ModuleId } from './module-ids';
export { moduleIds, isModuleId, type ModuleId } from './module-ids';

/** Reserved explicit pages take precedence; never generate duplicate paths. */
export const dynamicModuleIds = moduleIds.filter(id => id !== 'insights' && id !== 'frameworks');

export function routeFor(locale: Locale, id: ModuleId): string {
  if (!isLocale(locale) || !isModuleId(id)) throw new Error('Unsupported module route');
  return localizePath(locale, '/' + id);
}
