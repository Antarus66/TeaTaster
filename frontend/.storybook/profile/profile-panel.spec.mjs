import { expect, test } from '@playwright/test';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

// Scrolling rounds fractional CSS pixels. Allow less than one pixel at the
// clipped edge of the smallest (25px) column, and verify activation as well.
const inView = { ratio: 0.97 };

async function panel(page, story, lang = 'en') {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-panel--' +
      story +
      '&globals=locale:' +
      lang,
  );
  const tray = page.getByRole('tabpanel');
  await expect(tray).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  return tray;
}

test('Profile panel keeps the name column and infusion headings visible while scrolling both axes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const tray = await panel(page, 'twenty-groups');
  const end = tray.getByRole('button', { name: 'Infusion 20', exact: true });
  const last = tray.getByRole('rowheader').last();
  await tray.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    el.scrollLeft = el.scrollWidth;
  });
  await expect(end).toBeInViewport(inView);
  await expect(last).toBeInViewport(inView);
  const box = await tray.boundingBox();
  expect((await end.boundingBox()).y).toBeLessThan(box.y + 10);
  expect((await last.boundingBox()).x).toBeCloseTo(box.x);
  await end.press('Enter');
  await expect(end).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('tab', { name: 'Table' }).press('ArrowRight');
  const row = tray.getByRole('button', { name: /^Infusion 20 / });
  await expect(row).toHaveAttribute('aria-pressed', 'true');
  await expect(row).toBeInViewport(inView);
  await page.getByRole('tab', { name: 'Infusions' }).press('Home');
  await expect(end).toBeInViewport(inView);
  await end.press('Space');
  await expect(end).toBeFocused();
  const finalOption = page.getByRole('option').last();
  await page.getByRole('combobox').selectOption({ value: await finalOption.getAttribute('value') });
  await expect(last.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  await expect(last).toBeInViewport(inView);
  const mark = tray.locator('tbody tr').last().locator('td button').first();
  await expect(mark).toBeInViewport(inView);
  expect((await mark.boundingBox()).x).toBeGreaterThanOrEqual(
    box.x + (await last.boundingBox()).width - 1,
  );
});

test('Profile panel exposes the recorded and unset cell hints from the keyboard', async ({
  page,
}) => {
  const tray = await panel(page, 'recorded-and-unset');
  const cell = tray.getByRole('button', { name: /Lemon · Infusion 1 · Intensity 4/ });
  await cell.press('Space');
  await expect(cell).toBeFocused();
  await expect(page.getByRole('status')).toContainText('Intensity 4 of 5 · Leading note');
  await expect(page.getByRole('button', { name: /^(Play|Pause)$/ })).toHaveCount(0);
  await expect(page.locator('button').filter({ hasText: /^(Play|Pause)$/ })).toHaveCount(0);
  const all = page.getByRole('button', { name: 'All', exact: true });
  await all.press('Enter');
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await tray
    .getByRole('button', { name: /Light honey · Infusion 2 · Intensity unset/ })
    .press('Enter');
  await expect(page.getByRole('status')).toContainText('shown at 4 of 5');
  await expect(all).toHaveAttribute('aria-pressed', 'false');
});

test.describe('Profile panel on touch screens', () => {
  test.use({ hasTouch: true });

  test('a tall tea heading leaves the selected group visible in its outer scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    const tray = await panel(page, 'long-name');
    await expect(tray.getByRole('button', { name: 'Пролив 20', exact: true })).toBeInViewport(
      inView,
    );
    await page.getByRole('heading', { name: /Весняний/ }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('heading', { name: /Весняний/ })).toBeInViewport();
  });

  for (const [width, height] of [
    [320, 568],
    [740, 360],
  ]) {
    test('the last row and column remain reachable at ' + width + 'px', async ({ page }) => {
      await page.setViewportSize({ width, height });
      const tray = await panel(page, 'narrow');
      const end = tray.getByRole('button', { name: 'Пролив 20', exact: true });
      await expect(end).toBeInViewport(inView);
      await end.tap();
      await page.getByRole('tab', { name: 'Проливи' }).tap();
      const last = tray.getByRole('button', { name: /^Пролив 20 .*150 мл.*Сандал/ });
      await expect(last).toBeInViewport();
      await last.tap();
      await page.getByRole('tab', { name: 'Таблиця' }).tap();
      await expect(end).toBeInViewport(inView);
      await tray.evaluate((el) => (el.scrollTop = el.scrollHeight));
      const finalName = tray.getByRole('rowheader').last().getByRole('button');
      await finalName.tap();
      await expect(finalName).toHaveAttribute('aria-pressed', 'true');
      await expect(finalName).toBeInViewport(inView);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
  }
});
