import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

async function api() {
  expect(existsSync('src/lib/i18n.ts'), 'i18n contract is required').toBe(true);
  const path = '../../src/lib/i18n.ts';
  return import(path);
}

describe('locale_parity', () => {
  it('accepts only exact supported locales', async () => {
    const { isLocale } = await api();
    for (const locale of ['en','pl']) expect(isLocale(locale)).toBe(true);
    for (const locale of ['', 'de', 'EN', 'pl-PL', ' en', '../pl']) expect(isLocale(locale)).toBe(false);
  });
  it('localizes root and relative internal paths consistently', async () => {
    const { localizePath } = await api();
    expect(localizePath('en','/')).toBe('/en');
    expect(localizePath('pl','/')).toBe('/pl');
    expect(localizePath('pl','/insights')).toBe('/pl/insights');
    expect(localizePath('en','insights/synthetic')).toBe('/en/insights/synthetic');
    expect(localizePath('pl','/en/insights')).toBe('/pl/insights');
  });
  it('rejects unsafe routes and unknown locales', async () => {
    const { localizePath } = await api();
    for (const path of ['//example.com','https://example.com','/../pl','/%2e%2e/pl','/a\\b','/a?x=1','/a#x']) expect(()=>localizePath('en',path),path).toThrow();
    expect(()=>localizePath('de','/')).toThrow();
  });
  it('has nonempty matching UI keys and real localized values', async () => {
    const { t } = await api();
    const en=JSON.parse(readFileSync('src/content/ui/en.json','utf8'));
    const pl=JSON.parse(readFileSync('src/content/ui/pl.json','utf8'));
    expect(Object.keys(en).sort()).toEqual(Object.keys(pl).sort());
    for (const key of Object.keys(en)) {
      expect(typeof en[key]).toBe('string');
      expect(typeof pl[key]).toBe('string');
      expect(en[key].trim().length).toBeGreaterThan(0);
      expect(pl[key].trim().length).toBeGreaterThan(0);
      expect(t('en',key)).toBe(en[key]);
      expect(t('pl',key)).toBe(pl[key]);
    }
    expect(t('en','home.pending')).toBe('In preparation');
    expect(t('pl','home.pending')).toBe('W przygotowaniu');
  });
  it('missing keys fall back to a safe visible key, not undefined or a prototype value',async()=>{
    const {t}=await api();
    for(const key of ['synthetic.missing','toString','__proto__']) expect(t('pl',key)).toBe(key);
  });
});
