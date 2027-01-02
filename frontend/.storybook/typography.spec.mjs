import { expect, test } from '@playwright/test';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function inspectFonts(page) {
  // Computed font-family also lists unavailable faces. Check what Chromium painted.
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument');

  return async function rendered(selector) {
    const { nodeId } = await session.send('DOM.querySelector', {
      nodeId: root.nodeId,
      selector: '#storybook-root ' + selector,
    });
    const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
    return fonts.filter((f) => f.glyphCount > 0);
  };
}

for (const locale of ['en', 'ua', 'cs']) {
  test('wheel lettering in the offline catalog · ' + locale, async ({ page }) => {
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=pages-live-tasting--wheel-typography&globals=locale:' +
        locale,
    );
    await expect(page.locator('[data-ring]')).toHaveCount(142);
    const loaded = await page.evaluate(async () => {
      const weights = [400, 450, 525, 700];

      return Promise.all(
        weights.map(async (weight) => {
          const faces = await document.fonts.load(
            weight + ' 16px "Source Sans 3"',
            'Tea Ґґ Єє Іі Її ČĎĚŇŘŠŤŮŽ',
          );

          return faces.length;
        }),
      );
    });
    expect(loaded).toEqual([3, 3, 3, 3]);
    const rendered = await inspectFonts(page);

    for (const selector of [
      '[data-category] text[font-size="28"] textPath',
      '[data-category] text[font-size="18"] textPath',
      '[data-ring="taste"] textPath',
      '[data-ring="character"] text',
      '[data-ring="outer"] text',
      '[data-selected="true"] text',
    ]) {
      await expect(page.locator(selector).first()).toHaveCSS('text-transform', 'uppercase');
      const fonts = await rendered(selector);
      expect(fonts.length, selector).toBeGreaterThan(0);

      for (const font of fonts) {
        expect(font.isCustomFont, selector).toBe(true);
        expect(font.familyName, selector).toContain('Source Sans 3');
      }
    }
  });

  test('local wordmark and bilingual heading glyphs · ' + locale, async ({ page }) => {
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--typography&globals=locale:' +
        locale,
    );
    await expect(page.locator('#storybook-root h3').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const rendered = await inspectFonts(page);
    const brand = await rendered('h1');
    expect(brand).toEqual([
      expect.objectContaining({
        isCustomFont: true,
        familyName: expect.stringMatching(/Shippori Mincho/),
      }),
    ]);
    const mixed = await rendered('h3');
    expect(mixed.length).toBeGreaterThan(0);

    for (const font of mixed) {
      expect(font).toMatchObject({ isCustomFont: true, familyName: expect.stringMatching(/Lora/) });
    }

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

test('wheel fallback preserves targets and keyboard selection', async ({ page }) => {
  const url =
    'http://catalog.local/iframe.html?viewMode=story&id=pages-live-tasting--wheel-typography&globals=locale:ua';
  await page.setViewportSize({ width: 390, height: 844 });
  const targets = page.locator('[data-ring]');

  async function geometry() {
    await expect(targets).toHaveCount(142);
    await page.evaluate(() => document.fonts.ready);

    return targets.evaluateAll((nodes) =>
      nodes.map((n) => [
        n.dataset.id,
        n.dataset.selected,
        n.getAttribute('transform'),
        n.querySelector('path').getAttribute('d'),
      ]),
    );
  }

  await page.goto(url);
  const original = await geometry();
  await page.route('**/*.woff2', (route) => route.abort());
  await page.reload();
  expect(await geometry()).toEqual(original);
  const rendered = await inspectFonts(page);

  for (const selector of ['[data-ring="outer"] text', '[data-category] textPath']) {
    const fonts = await rendered(selector);
    expect(fonts.length).toBeGreaterThan(0);
    expect(fonts.every((f) => !f.isCustomFont)).toBe(true);
  }

  const berry = page.locator('[data-id="raspberry"]');
  await berry.press('Enter');
  await expect(berry).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('slider').press('Escape');
  await berry.press('Space');
  await expect(page.getByRole('slider')).toBeVisible();
  await expect(berry).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('slider').press('Escape');
  await page.getByRole('button', { name: /Прибрати Малин/i }).click();
  await expect(berry).toHaveAttribute('aria-pressed', 'false');
});
