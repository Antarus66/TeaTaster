import { expect, test } from '@playwright/test';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

for (const [locale, width, labels] of [
  ['en', 1440, { names: 'Names', infusions: 'Infusions', all: 'All', number: 'Infusion 3' }],
  ['ua', 390, { names: 'Назви', infusions: 'Проливи', all: 'Усі', number: 'Пролив 3' }],
]) {
  test('the 2D column controls shared inspection in ' + locale, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=pages-review--profile-infusion-column&globals=locale:' +
        locale,
    );
    const column = page.locator('[data-column=true] > [role=group]');
    const all = column.getByRole('button', { name: labels.all, exact: true });
    const third = column.getByRole('button', { name: labels.number, exact: true });
    const names = page.getByRole('checkbox', { name: labels.names, exact: true });
    const infusions = page.getByRole('checkbox', { name: labels.infusions, exact: true });
    await expect(names).not.toBeChecked();
    await expect(infusions).toBeChecked();
    await third.press('Enter');
    await expect(third).toHaveAttribute('aria-pressed', 'true');
    await all.click();
    await expect(all).toBeDisabled();
    await expect(third).toHaveAttribute('aria-pressed', 'false');
    await infusions.uncheck();
    await expect(column).toHaveCount(0);
    await names.check();
    await expect(page.locator('[data-ready="2d"] [data-names]')).toHaveAttribute(
      'data-names',
      'true',
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('all twenty numbers remain reachable in the compact column', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=pages-review--long-profile-infusion-column',
  );
  const column = page.locator('[data-column=true] > [role=group]');
  await expect(column.getByRole('button')).toHaveCount(21);
  const last = column.getByRole('button', { name: 'Infusion 20', exact: true });
  await last.click();
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await column.getByRole('button', { name: 'All', exact: true }).click();
  await expect(last).toHaveAttribute('aria-pressed', 'false');
});
