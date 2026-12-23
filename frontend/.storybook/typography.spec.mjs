import { test, expect } from '@playwright/test';
import { serveCatalog } from './static.mjs';

test.beforeEach(serveCatalog);

for (const locale of ['en', 'ua']) {
  test('local wordmark and bilingual heading glyphs · ' + locale, async ({ page }) => {
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--typography&globals=locale:' +
        locale,
    );
    await expect(page.locator('#storybook-root h3').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // Computed font-family also lists unavailable faces. Check what Chromium painted.
    const session = await page.context().newCDPSession(page);
    await session.send('DOM.enable');
    await session.send('CSS.enable');
    const { root } = await session.send('DOM.getDocument');
    async function rendered(selector) {
      const { nodeId } = await session.send('DOM.querySelector', {
        nodeId: root.nodeId,
        selector: '#storybook-root ' + selector,
      });
      const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
      return fonts.filter((f) => f.glyphCount > 0);
    }
    const brand = await rendered('h1');
    expect(brand).toEqual([
      expect.objectContaining({
        isCustomFont: true,
        familyName: expect.stringMatching(/Shippori Mincho/),
      }),
    ]);
    const mixed = await rendered('h3');
    expect(mixed.length).toBeGreaterThan(0);
    for (const font of mixed)
      expect(font).toMatchObject({ isCustomFont: true, familyName: expect.stringMatching(/Lora/) });
    await expect(page.locator('#storybook-root button:disabled').first()).toBeDisabled();
  });
}

test('font failure leaves history readable and the drawer operable', async ({ page }) => {
  const failed = [];
  await page.route('**/*.woff2', (route) => {
    failed.push(route.request().url());
    return route.abort();
  });
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=pages-history--desktop');
  const brand = page.locator('header .brand');
  await expect(brand).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(failed.length).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.record a').first()).toBeVisible();
  const menu = page.locator('header button').first();
  await menu.press('Enter');
  await expect(page.locator('nav .brand')).toHaveAttribute('href', '/');
  await page.keyboard.press('Escape');
  await expect(page.locator('nav')).toBeHidden();
  await expect(menu).toBeFocused();
});
