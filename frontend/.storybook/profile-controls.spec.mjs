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
    for (const name of ['Профіль смаку', 'Проливи', '3D', 'Таблиця']) {
      const tab = page.getByRole('tab', { name });
      await tab.tap();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tabpanel', { name })).toHaveAttribute(
        'id',
        await tab.getAttribute('aria-controls'),
      );
      await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(2);
    }
    await expect(page.getByRole('tab', { selected: true })).toHaveText(['3D', 'Таблиця']);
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

test('Profile controls show hover and keyboard focus without changing a selection', async ({
  page,
}) => {
  await open(page, 'trace-and-playback');
  const play = page.getByRole('button', { name: 'Play' });
  await expect(play).toBeEnabled();
  const fill = await play.evaluate((node) => getComputedStyle(node).backgroundColor);
  await play.hover();
  await expect(play).not.toHaveCSS('background-color', fill);
  await page.getByRole('button', { name: 'All' }).focus();
  await page.keyboard.press('Tab');
  await expect(play).toBeFocused();
  await expect(play).toHaveCSS('outline-style', 'solid');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await play.press('Enter');
  const pause = page.getByRole('button', { name: 'Pause' });
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
  await pause.press('Space');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});
