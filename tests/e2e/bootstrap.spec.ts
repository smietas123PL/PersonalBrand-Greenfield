import { test, expect } from '@playwright/test';
test('bootstrap_smoke: root is HTTP 200 and not indexable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const response = await page.goto('http://127.0.0.1:3100/');
    expect(response?.status()).toBe(200);
    expect(response?.headers()['x-robots-tag']).toContain('noindex');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal Brand');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /nofollow/);
    await expect(page.getByText('W przygotowaniu', { exact: true })).toHaveAttribute('lang', 'pl');
  } finally { await context.close(); }
});
