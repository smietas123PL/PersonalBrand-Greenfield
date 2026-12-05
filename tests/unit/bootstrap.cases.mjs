import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../../', import.meta.url));
export function validateFixture(raw) {
  const dir = mkdtempSync(join(tmpdir(), 'pbg-fixture-'));
  try {
    const path = join(dir, 'index.json');
    if (raw !== undefined) writeFileSync(path, raw);
    return spawnSync(process.execPath, ['--experimental-strip-types', 'scripts/validate-content.ts', path], { cwd: root, encoding: 'utf8' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
export function readJson(name) { return JSON.parse(readFileSync(join(root, name), 'utf8')); }
export const fixtures = [
  { name: 'empty index accepted', raw: '{"articles":[],"frameworks":[]}', expected: 0, message: 'CONTENT_INDEX_VALID' },
  { name: 'draft article rejected', raw: '{"articles":[{"status":"draft"}],"frameworks":[]}', expected: 1, message: 'CONTENT_INDEX_INVALID' },
  { name: 'framework rejected', raw: '{"articles":[],"frameworks":[{}]}', expected: 1, message: 'CONTENT_INDEX_INVALID' },
  { name: 'profile rejected', raw: '{"articles":[],"frameworks":[],"profile":{}}', expected: 1, message: 'CONTENT_INDEX_INVALID' },
  { name: 'malformed JSON rejected', raw: '{broken', expected: 1, message: 'CONTENT_INDEX_INVALID' },
  { name: 'missing file rejected', raw: undefined, expected: 1, message: 'CONTENT_INDEX_INVALID' },
  { name: 'incorrect array type rejected', raw: '{"articles":{},"frameworks":[]}', expected: 1, message: 'CONTENT_INDEX_INVALID' },
];
