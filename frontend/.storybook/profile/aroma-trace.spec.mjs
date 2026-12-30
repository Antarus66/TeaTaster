import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function openTrace(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1120, height: 680 });
  // Observe the actual material draw and the focus ring of a single table cell.
  await page.addInitScript(() => {
    const gpu = WebGL2RenderingContext.prototype;
    const draw = gpu.drawElements;
    gpu.drawElements = function (...args) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const count = this.getUniformLocation(program, 'ironCount');

      if (count && !this.getUniform(program, this.getUniformLocation(program, 'dish'))) {
        window.seamCount = this.getUniform(program, count);
        window.kilnPrograms ??= new Set();
        window.kilnPrograms.add(program);
      }

      return draw.apply(this, args);
    };
    const pen = CanvasRenderingContext2D.prototype;
    const { arc, clearRect, clip } = pen;
    pen.clearRect = function (...args) {
      this.largest = { radius: 0 };
      this.cutouts = 0;
      return clearRect.apply(this, args);
    };
    pen.arc = function (x, y, radius, ...rest) {
      if (radius > this.largest?.radius) this.largest = { x, y, radius };

      return arc.call(this, x, y, radius, ...rest);
    };
    pen.clip = function (...args) {
      if (args[0] === 'evenodd') this.cutouts++;

      return clip.apply(this, args);
    };
  });
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=pages-review--fine-lines');
  const stage = page.locator('[data-ready="3d"]');
  const canvas = stage.locator('canvas[role=img]');
  const focus = () => canvas.evaluate((el) => el.getContext('2d').largest);
  const links = async (n) => {
    await expect(stage).toHaveAttribute('data-links', String(n));
    await expect.poll(() => page.evaluate(() => window.seamCount)).toBe(n);
    expect(await canvas.evaluate((el) => el.getContext('2d').cutouts)).toBe(0);
  };
  // The story enters 3D before its play function selects Moss. Wait for both
  // the lazy renderer and the actual selection before measuring the trace.
  const selector = page.locator('select:has(option[value=moss])');
  await stage.and(page.locator('[data-surface="kiln-freckles"]')).waitFor();
  await selector.locator('option[value=moss]:checked').waitFor({ state: 'attached' });
  await expect(selector).toHaveValue('moss');
  await links(3);
  return { stage, canvas, focus, links, selector };
}

test('rotating a hidden freckle into view lets it start a continuous aroma trace', async ({
  page,
}) => {
  const { stage, canvas, focus, links, selector } = await openTrace(page);
  // The first moss freckle starts behind the clay. Turn it towards the viewer.
  await page.locator('tr[data-trace=true] td button').first().click();
  await links(0);
  const hidden = await focus();
  await canvas.hover({ position: hidden });
  await expect(stage.locator('output')).toHaveCount(0);

  const { x, y, width, height } = await canvas.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 + 95, y + height / 2);
  await page.mouse.up();

  const first = await focus();
  expect(await page.evaluate(() => window.kilnPrograms.size)).toBe(1);
  await stage.getByRole('button', { name: 'All', exact: true }).click();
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
  await selector.selectOption('jasmine');
  await links(5);
  await page
    .getByRole('button', { name: 'All', exact: true })
    .and(page.locator('[aria-pressed]'))
    .click();
  await links(0);
});

test('opaque clay hides every rear seam pixel and retry restores the selected spans', async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.setViewportSize({ width: 1024, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const gpu = WebGL2RenderingContext.prototype;
    const draw = gpu.drawElements;
    gpu.drawElements = function (...args) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const location = this.getUniformLocation(program, 'ironCount');
      const count = location && this.getUniform(program, location);

      if (!count) return draw.apply(this, args);

      window.firedCup = this.canvas;

      if (window.hideSeam) this.uniform1i(location, 0);

      draw.apply(this, args);

      if (window.hideSeam) this.uniform1i(location, count);
    };
  });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--iron-seam',
  );
  const stage = page.locator('[data-surface="kiln-freckles"]');
  const canvas = stage.locator('canvas[role=img]');
  await expect(stage).toHaveAttribute('data-links', '3', { timeout: 15000 });
  async function redraw(hidden) {
    await page.evaluate((value) => {
      window.hideSeam = value;
    }, hidden);
    await canvas.press('ArrowLeft');
    await canvas.press('ArrowRight');
  }
  async function samePixels() {
    await redraw(true);
    await page.evaluate(() => {
      window.clearCup = window.firedCup.toDataURL();
    });
    await redraw(false);
    return page.evaluate(() => window.clearCup === window.firedCup.toDataURL());
  }
  expect(await samePixels()).toBe(false);

  // A single horizontal drag turns the selected bearing behind the wall.
  const { x, y, height } = await canvas.boundingBox();
  await page.mouse.move(x + 24, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + 310, y + height / 2);
  await page.mouse.up();

  expect(await samePixels()).toBe(true);
  await page.evaluate(() =>
    window.firedCup.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(stage).toHaveAttribute('data-links', '3', { timeout: 15000 });
  await canvas.press('Home');
  expect(await samePixels()).toBe(false);
});
