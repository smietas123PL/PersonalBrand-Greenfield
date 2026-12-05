// Supplemental dependency-free execution of the same real validator cases.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixtures, validateFixture, readJson } from './bootstrap.cases.mjs';
for (const {name, raw, expected, message} of fixtures) {
  test(name, () => {
    const result = validateFixture(raw);
    assert.equal(result.status, expected);
    assert.ok((result.stdout + result.stderr).includes(message), 'validator must emit its own verdict');
  });
}
test('Git automatic deployments disabled', () => assert.equal(readJson('vercel.json').git.deploymentEnabled,false));
