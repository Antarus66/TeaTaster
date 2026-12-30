import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

test('Ripple pools keeps every shore and paints only vertical falls for the selected aroma', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const pen = CanvasRenderingContext2D.prototype;
    const { clearRect, beginPath, lineTo, fill, createLinearGradient, clip } = pen;
    pen.clearRect = function (...args) {
      this.water = { shores: [], falls: [], diagonalCutouts: 0 };
      return clearRect.apply(this, args);
    };
    pen.beginPath = function () {
      this.vertices = [];
      return beginPath.call(this);
    };
    pen.lineTo = function (x, y) {
      this.vertices?.push([x, y]);
      return lineTo.call(this, x, y);
    };
    pen.fill = function (...args) {
      // The lake wash fills its projected polygon through the current path.
      if (!args.length && this.fillStyle instanceof CanvasGradient && this.vertices?.length) {
        this.water?.shores.push(this.vertices);
      }

      return fill.apply(this, args);
    };
    pen.createLinearGradient = function (x1, y1, x2, y2) {
      if (x1 === -1 && x2 === 1 && y1 === 0 && y2 === 0) {
        const { b, c, d } = this.getTransform();
        this.water?.falls.push({ b, c, d });
      }

      return createLinearGradient.call(this, x1, y1, x2, y2);
    };
    pen.clip = function (...args) {
      if (this.water && args[0] === 'evenodd') this.water.diagonalCutouts++;

      return clip.apply(this, args);
    };
  });
  await page.goto(
    'http://catalog.local/iframe.html?id=organisms-profile-scene--beaded-fall&viewMode=story',
  );
  const stage = page.locator('[data-ready="3d"]');
  const canvas = stage.locator('canvas[role=img]');
  const aroma = page.locator('select:has(option[value=moss])');
  const water = () => canvas.evaluate((el) => el.getContext('2d').water);
  await expect.poll(async () => (await water()).falls.length).toBe(5);

  for (const rotate of [false, true]) {
    if (rotate) await canvas.press('ArrowRight');

    await aroma.selectOption('');
    await expect.poll(async () => (await water()).falls.length).toBe(0);
    const { shores } = await water();
    expect(shores).toHaveLength(6);

    for (const [id, count] of [
      ['jasmine', 5],
      ['moss', 3],
      ['lemon', 2],
      ['coffee', 0],
    ]) {
      await aroma.selectOption(id);
      await expect(stage).toHaveAttribute('data-links', String(count));
      await expect.poll(async () => (await water()).falls.length).toBe(count);
      const frame = await water();
      expect(frame.shores).toEqual(shores);
      expect(frame.diagonalCutouts).toBe(0);

      for (const fall of frame.falls) {
        expect(fall.b).toBe(0);
        expect(fall.c).toBe(0);
        expect(fall.d).toBeGreaterThan(0);
      }
    }
  }
});
