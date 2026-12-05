import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

const file = resolve('src/styles/tokens.css');
const tokens = ['surface', 'text', 'muted', 'accent', 'border', 'focus'] as const;

function palette(selector: string): Map<string, string> {
  expect(existsSync(file), 'semantic token stylesheet must exist').toBe(true);
  const values = new Map<string, string>();
  postcss.parse(readFileSync(file, 'utf8')).walkRules((rule) => {
    if (rule.selectors.includes(selector)) {
      rule.walkDecls((decl) => { values.set(decl.prop, decl.value); });
    }
  });
  return values;
}
function luminance(hex: string): number {
  expect(hex).toMatch(/^#[0-9a-f]{6}$/i);
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
describe('theme_tokens', () => {
  it.each([
    ['adaptive/cinematic', '[data-theme="adaptive"]'],
    ['adaptive/editorial', '[data-theme="adaptive"] [data-context="editorial"]'],
    ['light', '[data-theme="light"]'],
    ['dark', '[data-theme="dark"]'],
  ])('%s provides readable semantic tokens', (name, selector) => {
    const p = palette(selector);
    for (const token of tokens) expect(p.get('--' + token), name + ':' + token).toMatch(/^#[0-9a-f]{6}$/i);
    for (const role of ['text', 'muted', 'accent']) {
      const ratio = contrast(p.get('--' + role)!, p.get('--surface')!);
      expect(ratio, name + ':' + role).toBeGreaterThanOrEqual(4.5);
      console.log('THEME_CONTRAST', name, role, ratio.toFixed(2));
    }
    for (const role of ['focus', 'border']) {
      const ratio = contrast(p.get('--' + role)!, p.get('--surface')!);
      expect(ratio, name + ':' + role).toBeGreaterThanOrEqual(3);
      console.log('THEME_CONTRAST', name, role, ratio.toFixed(2));
    }
  });
  it('adaptive changes context while light and dark are distinct', () => {
    expect(palette('[data-theme="adaptive"]').get('--surface')).not.toBe(palette('[data-theme="adaptive"] [data-context="editorial"]').get('--surface'));
    expect(palette('[data-theme="light"]').get('--surface')).not.toBe(palette('[data-theme="dark"]').get('--surface'));
  });
});
