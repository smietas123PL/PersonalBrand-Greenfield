import { readFileSync, readdirSync } from 'node:fs';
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
  if (!explicitPath && readdirSync(dirname(indexPath)).some((name) => name !== 'index.json')) {
    throw new Error('Unexpected file in public content directory');
  }
  console.log('CONTENT_INDEX_VALID: empty bootstrap public index');
} catch {
  // Fail closed; do not print possible private fixture contents.
  console.error('CONTENT_INDEX_INVALID: expected an empty bootstrap public index');
  process.exitCode = 1;
}
