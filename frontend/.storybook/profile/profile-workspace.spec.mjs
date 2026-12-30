import { expect, test } from '@playwright/test';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page, access) {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=templates-profile-workspace--' + access,
  );
  await expect(page.locator('header [role=tab]')).toHaveCount(3);
  await expect(page.locator('header')).toHaveCSS('border-bottom-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('header [role=tab] svg:visible')).toHaveCount(3);
  await expect(page.locator('[data-aroma-wheel]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test('Profile workspace keeps the private header, one active view and the last manual choice', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'member');
  const wheel = page.locator('[data-aroma-wheel]');
  await expect(wheel).toHaveCSS('width', '840px');
  expect(await wheel.boundingBox()).toMatchObject({ x: 300, y: 54, width: 840, height: 840 });
  await expect(page.locator('header')).toHaveCSS('height', '48px');
  await expect(page.locator('header .brand')).toHaveCSS('font-weight', '700');
  await expect(page.locator('header .brand')).toHaveCSS('font-family', /Shippori Mincho/);
  const account = page.getByRole('button', { name: 'Profile menu' });
  await account.click();
  await expect(page.getByText('Sign out')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(account).toBeFocused();
  await page.getByLabel('Notes').fill('Jasmine');
  const tabs = page.getByRole('tab');
  await tabs.first().press('ArrowRight');
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Taste profile' })).toBeVisible();
  await expect(wheel).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Infusion 1', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(page.getByLabel('Notes')).toHaveCount(1);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await page.locator('.details textarea').evaluate((node) => node.focus());
  await expect(tabs.nth(1)).toBeFocused();
  await page.getByRole('button', { name: 'Infusion 20' }).click();
  await tabs.last().click();
  await expect(page.getByRole('button', { name: 'Infusion 20' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await tabs.last().press('Home');
  await expect(tabs.first()).toBeFocused();
  await expect(page.getByLabel('Notes')).toHaveValue('Jasmine');
  await expect(page.locator('.picks')).toHaveCSS('width', '270px');
  await expect(page.locator('.tray button[aria-pressed=true]')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.tray button[aria-pressed=true]')).toHaveText('Infusion 20');
  await expect(wheel).toHaveCount(1);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('Profile workspace fits the Ukrainian guest header across breakpoints and allows zoom shortcuts', async ({
  page,
}) => {
  await open(page, 'guest');
  await expect(page.locator('header .brand')).toBeVisible();

  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [761, 520],
    [768, 1024],
    [840, 620],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const overlap = await page.locator('header [role=tablist]').evaluate((tabs) => {
      const area = tabs.getBoundingClientRect();

      return Array.from(document.querySelectorAll('header > button, header > .brand')).some(
        (item) => {
          const rect = item.getBoundingClientRect();
          return rect.right > area.left && rect.left < area.right && rect.bottom > area.top;
        },
      );
    });
    expect(overlap).toBe(false);
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([width, height]);
  }

  const shortcuts = await page
    .getByRole('tab')
    .first()
    .evaluate((tab) =>
      ['+', '-', '0'].flatMap((key) =>
        [{ ctrlKey: true }, { metaKey: true }].map((modifiers) =>
          tab.dispatchEvent(
            new KeyboardEvent('keydown', {
              bubbles: true,
              cancelable: true,
              key,
              ...modifiers,
            }),
          ),
        ),
      ),
    );
  expect(shortcuts.every(Boolean)).toBe(true);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.5 });
  await expect.poll(() => page.evaluate(() => visualViewport.scale)).toBeCloseTo(1.5);
  await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('width', '840px');
  await cdp.detach();
});

test.describe('Profile workspace on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

  test('public header only exposes language and views, retaining Details across touch navigation', async ({
    page,
  }) => {
    await open(page, 'public');
    await expect(page.locator('header a')).toHaveCount(0);
    await expect(page.locator('header .brand')).toHaveCSS('font-weight', '700');
    await expect(page.locator('header .brand')).toHaveCSS('font-family', /Shippori Mincho/);
    await expect(page.locator('header button:not([role=tab])')).toHaveCount(1);
    await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('height', '358px');
    await expect(page.locator('.switch')).toHaveCSS('height', '44px');
    await page.locator('.switch').tap();
    const tabs = page.getByRole('tab');
    await tabs.last().tap();
    await expect(tabs.last()).toBeFocused();
    await expect(page.locator('.switch')).toBeHidden();
    await expect(page.getByRole('tabpanel', { name: 'Розвиток смаку 3D' })).toBeVisible();
    const scene = page.getByRole('heading', { name: /3D/ });
    const panel = page.getByRole('region', { name: 'Spring Mist' });
    expect((await scene.boundingBox()).y).toBeLessThan((await panel.boundingBox()).y);

    for (const [width, height] of [
      [568, 320],
      [740, 360],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height });
      const heading = await scene.boundingBox();
      expect(heading.x + heading.width).toBeLessThan((await panel.boundingBox()).x);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await tabs.first().tap();
    await expect(page.locator('.switch')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.details')).toBeVisible();
    await expect(page.locator('.picks')).toBeHidden();
    await page.locator('.switch').tap();
    await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('height', '358px');
  });
});
