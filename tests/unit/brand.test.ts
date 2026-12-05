import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
const fonts = ['Manrope', 'SourceSerif4', 'Inter'];
describe('brand_glyphs', () => {
  it.each(['src/components/brand/Monogram.tsx', 'src/components/brand/Wordmark.tsx', 'public/brand/gc.svg', 'src/styles/fonts.css', 'docs/design/assets.md'])('requires versioned brand asset %s', file => {
    expect(existsSync(file), file).toBe(true);
  });
  it.each(fonts)('%s covers Polish glyphs with recorded license', font => {
    const path = 'public/brand/fonts/' + font + '.ttf';
    expect(existsSync(path), path).toBe(true);
    expect(readFileSync('public/brand/fonts/' + font + '-OFL.txt', 'utf8')).toContain('SIL OPEN FONT LICENSE Version 1.1');
    const result = spawnSync('fc-query', ['--index=0', '--format=%{charset}', path], { encoding: 'utf8' });
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    const ranges = result.stdout.trim().split(/\s+/).map(item => item.split('-').map(x => parseInt(x, 16)));
    for (const ch of 'Zażółć gęślą jaźń ĄĆĘŁŃÓŚŹŻ') {
      const code = ch.codePointAt(0)!;
      expect(ranges.some(([a,b]) => a <= code && code <= (b ?? a)), font + ': ' + ch).toBe(true);
    }
  });
  it('uses the three self-hosted typographic roles', () => {
    expect(existsSync('src/styles/fonts.css')).toBe(true);
    const css = readFileSync('src/styles/fonts.css', 'utf8');
    for (const role of ['display', 'editorial', 'functional']) expect(css).toContain('--font-' + role + ':');
    expect(css).not.toMatch(/https?:\/\//);
    expect(css.match(/@font-face\s*\{/g)).toHaveLength(3);
  });
});
