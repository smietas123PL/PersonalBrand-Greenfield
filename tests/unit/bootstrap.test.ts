import { describe, expect, it } from 'vitest';
import { fixtures, validateFixture, readJson } from './bootstrap.cases.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './bootstrap.cases.mjs';

describe('bootstrap_smoke', () => {
  it.each(fixtures)('$name', ({raw, expected, message}) => {
    const result = validateFixture(raw);
    expect(result.status).toBe(expected);
    expect(result.stdout + result.stderr).toContain(message);
  });
  it('keeps Git automatic deployments disabled', () => {
    expect(readJson('vercel.json').git.deploymentEnabled).toBe(false);
  });
  it('uses the pinned Node version', () => {
    expect(process.versions.node).toBe(readFileSync(join(root, '.nvmrc'), 'utf8').trim());
  });
  it('has a real lockfile covering all direct dependencies', () => {
    const pkg = readJson('package.json');
    const lock = readJson('package-lock.json');
    expect(lock.lockfileVersion).toBeGreaterThanOrEqual(3);
    for (const [name, version] of Object.entries({...pkg.dependencies, ...pkg.devDependencies})) {
      expect(lock.packages[`node_modules/${name}`]?.version).toBe(version);
    }
  });
  it('exposes all contractual scripts', () => {
    const scripts = readJson('package.json').scripts;
    for (const name of ['dev','build','start','lint','typecheck','test','test:e2e','validate:content']) {
      expect(scripts[name]).toBeTruthy();
    }
  });
});
