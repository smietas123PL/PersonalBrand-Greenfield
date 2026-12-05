import { createHash } from 'node:crypto';
import { test, expect } from '@playwright/test';
import { DEFAULT_THEME, type Theme } from '../../src/components/theme/types';

const viewports = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
const themes: Theme[] = ['adaptive', 'light', 'dark'];
const tokenNames = ['surface', 'text', 'muted', 'accent', 'border', 'focus'];

test('theme_tokens: compiled CSS resolves context and explicit overrides', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(({ tokens, defaultTheme }) => {
    const main = document.querySelector('main')!;
    main.innerHTML = '<section data-context="cinematic"><button>Focus test</button></section><section data-context="editorial">Editorial</section>';
    const root = document.documentElement;
    const sections = Array.from(main.querySelectorAll('section'));
    const snapshot = () => sections.map(section => {
      const css = getComputedStyle(section);
      return {
        tokens: Object.fromEntries(tokens.map(name => [name, css.getPropertyValue('--' + name).trim()])),
        background: css.backgroundColor,
        text: css.color,
        scheme: css.colorScheme,
      };
    });
    root.removeAttribute('data-theme');
    const implicit = snapshot();
    root.dataset.theme = defaultTheme;
    const adaptive = snapshot();
    root.dataset.theme = 'light';
    const light = snapshot();
    root.dataset.theme = 'dark';
    const dark = snapshot();
    return { implicit, adaptive, light, dark };
  }, { tokens: tokenNames, defaultTheme: DEFAULT_THEME });
  expect(result.implicit).toEqual(result.adaptive);
  expect(result.adaptive.map(s => s.scheme)).toEqual(['dark', 'light']);
  expect(result.light.map(s => s.scheme)).toEqual(['light', 'light']);
  expect(result.dark.map(s => s.scheme)).toEqual(['dark', 'dark']);
  expect(result.adaptive[0]).toEqual(result.dark[0]);
  expect(result.adaptive[1]).toEqual(result.light[1]);
  expect(result.light[0]).toEqual(result.light[1]);
  expect(result.dark[0]).toEqual(result.dark[1]);
  expect(result.light[0].background).not.toEqual(result.dark[0].background);
  for (const scheme of [result.adaptive, result.light, result.dark]) {
    for (const section of scheme) {
      for (const token of tokenNames) expect(section.tokens[token]).toMatch(/^#[0-9a-f]{6}$/i);
    }
  }
  await page.keyboard.press('Tab');
  const focus = page.getByRole('button', { name: 'Focus test' });
  await expect(focus).toBeFocused();
  await expect(focus).toHaveCSS('outline-style', 'solid');
  await expect(focus).toHaveCSS('outline-width', '2px');
});

for (const theme of themes) {
  test('visual specimen: ' + theme + ' at four viewports', async ({ page }) => {
    test.setTimeout(90000);
    await page.goto('/');
    // Neutral test-only specimen mounted into the actual Next build. No product
    // routes, editorial content, credentials, or remote requests are introduced.
    await page.evaluate(mode => {
      document.documentElement.dataset.theme = mode;
      const style = document.createElement('style');
      style.textContent = [
        '#theme-sample{display:block;width:100%;max-width:1100px;margin:auto;padding:clamp(16px,5vw,64px);text-align:left;min-height:100vh;box-sizing:border-box}',
        '#theme-sample h1{font-size:clamp(36px,6vw,72px);line-height:1.04;font-weight:650;letter-spacing:-.05em;margin:12px 0 16px}',
        '#theme-sample .eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);font-weight:600}',
        '#theme-sample .intro{color:var(--muted);font-size:14px;line-height:1.55;margin-bottom:32px}',
        '#theme-sample .panels{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}',
        '#theme-sample section{border:1px solid var(--border);border-radius:var(--radius-panel);padding:clamp(16px,3vw,32px);min-width:0}',
        '#theme-sample h2{font-size:clamp(24px,3vw,36px);line-height:1.12;font-weight:600;letter-spacing:-.035em;margin:14px 0}',
        '#theme-sample .sample{font-size:15px;line-height:1.5;color:var(--muted);margin:0 0 22px}',
        '#theme-sample .accent{color:var(--accent);font-size:14px;font-weight:600;display:inline-block;margin-bottom:24px}',
        '#theme-sample .swatches{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 8px}',
        '#theme-sample .swatch{min-width:0;display:grid;gap:6px;color:var(--muted);font-size:10px}',
        '#theme-sample .swatch i{width:32px;height:24px;border-radius:var(--radius-ui);border:1px solid var(--border)}',
        '#theme-sample .foot{font-size:11px;color:var(--muted);margin-top:24px}',
        '@media(max-width:600px){#theme-sample .panels{grid-template-columns:1fr}#theme-sample .intro{margin-bottom:20px}}',
      ].join('\n');
      document.head.append(style);
      const main = document.querySelector('main')!;
      main.id = 'theme-sample';
      main.removeAttribute('class');
      const swatches = ['surface','text','muted','accent','border','focus'].map(name =>
        '<span class="swatch"><i style="background:var(--' + name + ')"></i>' + name + '</span>').join('');
      const panel = (context: string, label: string) =>
        '<section data-context="' + context + '"><div class="eyebrow">Context / Kontekst</div><h2>' + label +
        '</h2><p class="sample">Primary and secondary text.<br>Tekst podstawowy i pomocniczy.</p><span class="accent">Accent / Akcent</span><div class="swatches">' +
        swatches + '</div></section>';
      const label = mode.charAt(0).toUpperCase() + mode.slice(1);
      main.innerHTML = '<div class="eyebrow">Personal Brand — Design System / 01</div><h1>' + label +
        '</h1><p class="intro">Theme study / Próbka motywu<br>Candidate palette · Not final branding</p><div class="panels">' +
        panel('cinematic','Cinematic') + panel('editorial','Editorial') +
        '</div><p class="foot">TASK-01-01 · Neutral CI specimen · EN / PL</p>';
    }, theme);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(theme.charAt(0).toUpperCase() + theme.slice(1));
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, theme + ' at ' + viewport.width).toBeLessThanOrEqual(viewport.width);
      for (const section of await page.locator('#theme-sample section').all()) await expect(section).toBeVisible();
      // Standard runner logs are the transport, not Actions artifact storage.
      // Only fixed synthetic content is encoded. Bound size and log only on CI push.
      if (process.env.PBG_CI_VISUAL === '1') {
        const bytes = await page.screenshot({ type: 'jpeg', quality: 48, fullPage: true, animations: 'disabled' });
        expect(bytes.length).toBeLessThan(150000);
        const id = theme + '-' + viewport.width;
        const encoded = bytes.toString('base64');
        const chunks = Math.ceil(encoded.length / 2048);
        console.log('PBG_VISUAL_START', id, createHash('sha256').update(bytes).digest('hex'), chunks, bytes.length);
        for (let i = 0; i < chunks; i++) console.log('PBG_VISUAL_CHUNK', id, String(i).padStart(4,'0'), encoded.slice(i*2048,(i+1)*2048));
        console.log('PBG_VISUAL_END', id);
      }
    }
  });
}
