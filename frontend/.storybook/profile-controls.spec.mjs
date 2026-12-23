import { test, expect } from '@playwright/test';
import { serveCatalog } from './static.mjs';

test.beforeEach(serveCatalog);

function open(page, story) {
  return page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=molecules-profile-controls--' + story,
  );
}

test.describe('Profile controls on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } });

  test('tapping each tab group preserves the other selection and never submits', async ({
    page,
  }) => {
    await open(page, 'phone-tabs');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(5);
    await page.locator('form').evaluate((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        form.dataset.submitted = 'true';
      });
    });
    for (const name of ['Профіль смаку', 'Проливи', 'Розвиток смаку 3D', 'Таблиця']) {
      const tab = page.getByRole('tab', { name });
      await tab.tap();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tabpanel', { name })).toHaveAttribute(
        'id',
        await tab.getAttribute('aria-controls'),
      );
      await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(2);
    }
    await expect(page.getByRole('tab', { selected: true })).toHaveText(['Розвиток смаку 3D', 'Таблиця']);
    await expect(page.locator('form')).not.toHaveAttribute('data-submitted', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('compact checkboxes retain independent 44px touch targets', async ({ page }) => {
    await open(page, 'tower-camera');
    const names = page.getByLabel('Names');
    await expect(names).toHaveCSS('width', '16px');
    const label = names.locator('..');
    expect((await label.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await label.tap();
    await expect(names).not.toBeChecked();
    await expect(page.getByLabel('Infusions')).toBeChecked();
  });
});

test('All restores manual selection from the keyboard', async ({ page }) => {
  await open(page, 'manual-selection');
  const all = page.getByRole('button', { name: 'All', exact: true });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Infusion 3', exact: true }).first().click();
  await expect(all).toHaveAttribute('aria-pressed', 'false');
  const fill = await all.evaluate((node) => getComputedStyle(node).backgroundColor);
  await all.hover();
  await expect(all).not.toHaveCSS('background-color', fill);
  await page.getByRole('combobox').focus();
  await page.keyboard.press('Tab');
  await expect(all).toBeFocused();
  await expect(all).toHaveCSS('outline-style', 'solid');
  await all.press('Enter');
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { pressed: true })).toHaveCount(1);

  await open(page, 'long-trace');
  const translated = page.getByRole('button', { name: 'Усі', exact: true });
  await expect(translated).toHaveAttribute('aria-pressed', 'false');
  await translated.press('Space');
  await expect(translated).toHaveAttribute('aria-pressed', 'true');

  await open(page, 'empty');
  await expect(all).toBeDisabled();
});

for (const [story, width] of [['tabs-and-panels', 1440], ['phone-tabs', 320]]) {
  test(`${story} keeps selected text centred with a distinct keyboard focus`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page, story);
    const group = page.getByRole('tablist').first();
    const active = group.getByRole('tab', { selected: true });
    await active.focus();
    await page.evaluate(() => document.fonts.ready);
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowRight');
      await expect(active).toBeFocused();
      await expect(active).toHaveCSS('outline-style', 'solid');
      await expect(active.locator('svg')).toBeVisible();
      const metrics = await active.evaluate((button) => {
        const text = document.createRange();
        text.selectNodeContents(button.lastChild);
        const label = text.getBoundingClientRect();
        const rect = button.getBoundingClientRect();
        const wash = getComputedStyle(button, '::before');
        return {
          offset: Math.abs((label.left + label.right - rect.left - rect.right) / 2),
          height: rect.height,
          edge: wash.borderBottomWidth,
          fill: wash.backgroundColor,
        };
      });
      expect(metrics.offset).toBeLessThanOrEqual(1);
      expect(metrics.height).toBeGreaterThanOrEqual(44);
      expect(metrics.edge).toBe('3px');
      expect(metrics.fill).not.toBe('rgba(0, 0, 0, 0)');
    }
  });
}
