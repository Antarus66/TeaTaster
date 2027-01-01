import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
test.beforeEach(serveCatalog);

const url = 'http://catalog.local/iframe.html?viewMode=story&id=tea-views-mobile-wheel--';

test('turning the quarter browses without recording and keeps the original touch target', async ({
  page,
}) => {
  await page.goto(url + 'a&globals=locale:ua');
  const chart = page.locator('svg[role=group]');
  const picks = page.locator('footer button');
  const title = page.locator('main h2');
  await expect(title).toHaveText('Цитрусові');
  await page.evaluate(() => document.fonts.ready);
  const { x, y, width } = await chart.boundingBox();
  await page.mouse.move(x + width * 0.6, y + width * 0.7);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.25, y + width * 0.4, { steps: 8 });
  await page.mouse.up();
  await expect(title).not.toHaveText('Цитрусові');
  await expect(picks).toHaveCount(2);
  await page.getByRole('button', { name: 'Попередня група' }).press('ArrowLeft');
  await expect(picks).toHaveCount(2);

  await page.reload();
  await chart.getByRole('button', { name: 'Садові квіти' }).tap();
  await chart.getByRole('button', { name: 'Цитрусові' }).tap();
  await expect(title).toHaveText('Цитрусові');
  await page.locator('[data-strength-id=bergamot]').tap();
  await expect(picks).toHaveCount(3);
  await page.getByRole('button', { name: 'Наступний пролив' }).tap();
  await expect(picks).toHaveCount(0);
});

test('each family and the searchable index expose the same choices', async ({ page }) => {
  await page.goto(url + 'b');
  const notes = page.locator('[data-strength-id]');
  const ids = new Set();
  const next = page.getByRole('button', { name: 'Next family' });

  for (let family = 0; family < 16; family++) {
    await expect(notes).toHaveCount(8);
    const group = await notes.evaluateAll((items) => items.map((item) => item.dataset.strengthId));

    for (const id of group) ids.add(id);

    await next.press('Enter');
  }

  expect(ids.size).toBe(128);
  await page.goto(url + 'c');
  await expect(notes).toHaveCount(128);
  const all = await notes.evaluateAll((items) => items.map((item) => item.dataset.strengthId));
  expect(new Set(all)).toEqual(ids);
  await page.getByRole('searchbox').fill('Citrus');
  await expect(notes).toHaveCount(4);
  await page.locator('[data-strength-id=lemon]').tap();
  await expect(page.locator('footer button')).toHaveCount(1);
});
