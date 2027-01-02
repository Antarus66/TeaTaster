import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

const id = 'tea-views-opening-wheel--unfold';
const preview = 'http://catalog.local/iframe.html?viewMode=story&id=';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
test.beforeEach(serveCatalog);

test('one wheel per level keeps picks in the active infusion', async ({ page }) => {
  await page.goto(preview + id);
  const wheel = page.locator('svg[role=group]');
  const picks = page.locator('footer button');
  await expect(wheel.locator('[data-tier=group], [data-tier=note]')).toHaveCount(0);
  const brightFruit = wheel.getByRole('button', { name: 'Bright fruit', exact: true });
  const next = page.getByRole('button', { name: 'Next family' });
  await next.press('ArrowRight');
  await expect(wheel.getByRole('button', { name: 'Ripe fruit', pressed: true })).toBeVisible();
  await next.press('ArrowLeft');
  await brightFruit.tap();
  await expect(wheel.locator('[data-tier=family], [data-tier=note]')).toHaveCount(0);
  await expect(wheel.locator('[data-tier=group]')).toHaveCount(2);
  await wheel.getByRole('button', { name: 'Citrus', exact: true }).tap();
  await expect(wheel.locator('[data-tier=family], [data-tier=group]')).toHaveCount(0);
  await expect(wheel.locator('[data-tier=note]')).toHaveCount(4);
  const aroma = wheel.getByRole('button', { name: 'Bergamot', exact: true });
  await aroma.tap();
  await expect(picks).toHaveCount(3);
  await page.getByRole('button', { name: 'Back · Bright fruit' }).tap();
  await page.getByRole('button', { name: 'Back · Aroma families' }).tap();
  await expect(brightFruit).toHaveAttribute('aria-pressed', 'true');
  await expect(picks).toHaveCount(3);
  await page.locator('header button').last().tap();
  await expect(picks).toHaveCount(0);
});

test('keyboard opens and closes levels with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(preview + id + '&globals=locale:ua');
  const wheel = page.locator('svg[role=group]');
  await expect(wheel.getByRole('button', { name: 'Свіжі фрукти' })).toBeVisible();
  const audit = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze();
  expect(audit.violations).toEqual([]);
  await wheel.getByRole('button', { name: 'Свіжі фрукти' }).press('Enter');
  await expect(page.locator(':focus h2')).toHaveText('Свіжі фрукти');
  await expect(wheel.locator('[data-tier=group]').first().locator('..')).toHaveCSS(
    'animation-name',
    'none',
  );
  await wheel.getByRole('button', { name: 'Цитрусові', exact: true }).press('Space');
  await expect(page.locator(':focus h2')).toHaveText('Цитрусові');
  await page.keyboard.press('Escape');
  await expect(page.locator(':focus h2')).toHaveText('Свіжі фрукти');
});
