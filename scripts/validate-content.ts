import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const explicitPath = process.argv[2];
const indexPath = resolve(explicitPath ?? 'src/content/index.json');
try {
  const data: unknown = JSON.parse(readFileSync(indexPath, 'utf8'));
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Invalid index shape');
  const index = data as Record<string, unknown>;
  if (Object.keys(index).sort().join(',') !== 'articles,frameworks') throw new Error('Unexpected public content keys');
  if (!Array.isArray(index.articles) || index.articles.length !== 0 || !Array.isArray(index.frameworks) || index.frameworks.length !== 0) {
    throw new Error('Bootstrap permits only empty public content arrays');
  }
  if (!explicitPath) {
    const dir = dirname(indexPath);
    const ui = resolve(dir, 'ui');
    if (readdirSync(dir).sort().join(',') !== 'home,index.json,ui' ||
        !lstatSync(indexPath).isFile() || !lstatSync(ui).isDirectory() ||
        readdirSync(ui).sort().join(',') !== 'en.json,pl.json') {
      throw new Error('Unexpected public content file');
    }
    const home = resolve(dir,'home');
    if (!lstatSync(home).isDirectory() || readdirSync(home).sort().join(',') !== 'en.json,pl.json') throw new Error('Unexpected home content file');
    const neutralHome = {"en":{"title":"Beyond Technology","identity":"Personal Brand","status":"In preparation","explore":"Explore modules","about":"About"},"pl":{"title":"Beyond Technology","identity":"Marka osobista","status":"W przygotowaniu","explore":"Poznaj moduły","about":"O mnie"}};
    for (const locale of ['en','pl'] as const) {
      const file = resolve(home,locale+'.json');
      if(!lstatSync(file).isFile()) throw new Error('Invalid home file');
      const value = JSON.parse(readFileSync(file,'utf8'));
      const expected = neutralHome[locale];
      if(!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).sort().join(',')!==Object.keys(expected).sort().join(',') ||
        Object.entries(expected).some(([key,text])=>value[key]!==text)) throw new Error('Unapproved home copy');
    }
    const keys = ["error.back","error.notFound","home.explorer","home.featured","home.featuredEmpty","home.pending","home.title","language.back","language.choose","language.name","module.about","module.case-studies","module.comingSoon","module.connect","module.experience","module.expertise","module.frameworks","module.insights","module.projects","module.vision","nav.closeMenu","nav.explore","nav.home","nav.language","nav.menu","nav.modules","nav.skip","nav.theme","theme.adaptive","theme.dark","theme.light"].join(',');
    for (const locale of ['en','pl']) {
      const file = resolve(ui, locale + '.json');
      if (!lstatSync(file).isFile()) throw new Error('Invalid UI file');
      const dictionary: unknown = JSON.parse(readFileSync(file, 'utf8'));
      if (typeof dictionary !== 'object' || dictionary === null || Array.isArray(dictionary) ||
          Object.keys(dictionary).sort().join(',') !== keys ||
          Object.values(dictionary).some(value => typeof value !== 'string' || !value.trim() || value.length > 100)) {
        throw new Error('Invalid UI dictionary');
      }
    }
  }
  console.log('CONTENT_INDEX_VALID: empty bootstrap public index');
} catch {
  // Fail closed; do not print possible private fixture contents.
  console.error('CONTENT_INDEX_INVALID: expected an empty bootstrap public index');
  process.exitCode = 1;
}
