import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function openTrace(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1120, height: 680 });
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
  // The story enters 3D before its play function selects Moss. Wait for both
  // the lazy renderer and the actual selection before measuring the trace.
  const selector = page.locator('select:has(option[value=moss])');
  await stage.and(page.locator('[data-surface="kiln-freckles"]')).waitFor();
  await selector.locator('option[value=moss]:checked').waitFor({ state: 'attached' });
  await expect(selector).toHaveValue('moss');
  await links(3);
  return { stage, canvas, starts, links, selector };
}

test('rotating a hidden freckle into view lets it start a continuous aroma trace', async ({
  page,
}) => {
  const { stage, canvas, starts, links, selector } = await openTrace(page);
  // The first moss freckle starts behind the clay. Turn it towards the viewer.
  const hidden = (await starts())[0];
  await canvas.hover({ position: hidden });
  await expect(stage.locator('output')).toHaveCount(0);

  const { x, y, width, height } = await canvas.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 95, y + height / 2);
  await page.mouse.up();

  const first = (await starts())[0];
  await selector.selectOption('');
  await links(0);
  await canvas.hover({ position: first });
  await expect(stage.locator('output')).toContainText('Moss · Infusion 1');
  await links(0);
  await canvas.click({ position: first });
  await links(3);
  await expect(selector).toHaveValue('moss');
});

test('the trace survives label and projection changes', async ({ page }) => {
  const { links } = await openTrace(page);
  await page.getByRole('checkbox', { name: 'Infusions', exact: true }).uncheck();
  await links(3);
  const tabs = page.locator('header [role=tab]');
  await tabs.nth(1).click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-links', '0');
  await tabs.nth(2).click();
  await links(3);
});

test('the table clears the trace for single cells and infusions and restores it for a row', async ({
  page,
}) => {
  const { links } = await openTrace(page);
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
});
test('the aroma selector links repeated notes and leaves isolated occurrences unconnected', async ({
  page,
}) => {
  const { links, selector } = await openTrace(page);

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
