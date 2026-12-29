import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

test('one continuous aroma trace follows the measured marks and clears on single targets', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  // Record the lower endpoint cutouts on the visible canvas to check the actual paint,
  // independently of the selection summary and logical pair count.
  await page.addInitScript(() => {
    const pen = CanvasRenderingContext2D.prototype;
    const { arc, clip, clearRect } = pen;
    pen.clearRect = function (...args) {
      this.starts = [];
      return clearRect.apply(this, args);
    };
    pen.arc = function (x, y, ...args) {
      this.center = { x, y };
      return arc.call(this, x, y, ...args);
    };
    pen.clip = function (...args) {
      if (args[0] === 'evenodd') this.starts?.push(this.center);

      return clip.apply(this, args);
    };
  });
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=pages-review--fine-lines');
  const stage = page.locator('[data-ready="3d"]');
  const canvas = stage.locator('canvas[role=img]');
  const starts = () => canvas.evaluate((el) => el.getContext('2d').starts);
  const links = async (n) => {
    await expect(stage).toHaveAttribute('data-links', String(n));
    await expect.poll(starts).toHaveLength(n);
  };
  await links(3);
  await expect(stage).toHaveAttribute('data-surface', 'kiln-freckles');
  // The first moss freckle starts behind the clay. Turn it towards the viewer.
  const hidden = (await starts())[0];
  await canvas.hover({ position: hidden });
  await expect(stage.locator('output')).toHaveCount(0);

  for (let turn = 0; turn < 5; turn++) await canvas.press('ArrowRight');

  const first = (await starts())[0];
  const selector = page.locator('select:has(option[value=moss])');
  await selector.selectOption('');
  await links(0);
  await canvas.hover({ position: first });
  await expect(stage.locator('output')).toContainText('Moss · Infusion 1');
  await links(0);
  await canvas.click({ position: first });
  await links(3);
  await expect(selector).toHaveValue('moss');
  await page.getByRole('checkbox', { name: 'Infusions', exact: true }).uncheck();
  await links(3);
  const tabs = page.locator('header [role=tab]');
  await tabs.nth(1).click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-links', '0');
  await tabs.nth(2).click();
  await links(3);
  const moss = page.locator('tr[data-trace=true]');
  await moss.locator('td button').first().click();
  await links(0);
  await moss.locator('th button').click();
  await links(3);
  await page
    .getByRole('columnheader')
    .getByRole('button', { name: 'Infusion 1', exact: true })
    .click();
  await links(0);

  for (const [id, count] of [
    ['jasmine', 5],
    ['lemon', 2],
    ['coffee', 0],
  ]) {
    await selector.selectOption(id);
    await links(count);
  }

  await expect(page.locator('tr[data-trace=true] td button')).toHaveCount(3);
});
