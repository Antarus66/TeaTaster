import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page) {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--sea-of-mist',
  );
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '39');
  await page.evaluate(() => document.fonts.ready);
}
const tab = (page, name) => page.getByRole('tab', { name, exact: true });

test('Sea of mist reverses a lift, orbits solid clouds and releases the surface', async ({
  page,
}) => {
  await open(page);
  const stage = page.locator('[data-ready]');
  const tower = tab(page, 'Taste evolution 3D');
  const profile = tab(page, 'Taste profile');
  await tower.click();
  await expect
    .poll(async () => Number(await stage.getAttribute('data-lift')))
    .toBeGreaterThan(0.06);
  await profile.click();
  await expect(stage).toHaveAttribute('data-ready', '2d');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await tower.click();
  await expect(stage).toHaveAttribute('data-ready', '3d');
  await expect(stage).toHaveAttribute('data-angle', '-0.81');
  const canvas = stage.locator('canvas[role=img]');
  // Sample the opaque body separately from fine leaders and measured dots.
  const extent = () =>
    canvas.evaluate((el) => {
      const data = el.getContext('2d').getImageData(0, 0, el.width, el.height).data;
      let left = el.width;
      let right = 0;
      let area = 0;

      for (let i = 3; i < data.length; i += 4) {
        if (data[i] !== 244) continue;

        const x = ((i - 3) / 4) % el.width;
        left = Math.min(x, left);
        right = Math.max(x, right);
        area++;
      }

      return { left, right, area };
    });
  const start = await extent();
  expect(start.area).toBeGreaterThan(1000);
  await canvas.press('ArrowRight');
  await canvas.press('ArrowUp');
  expect(await extent()).not.toEqual(start);
  await canvas.press('Home');
  expect(await extent()).toEqual(start);
  await expect(stage).toHaveAttribute('data-points', '39');
  await tab(page, 'Full wheel').click();
  await expect(canvas).toHaveCount(0);
});

test('a failed 3D buffer leaves the plan usable and retries from the same tea', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.createImageData;
    CanvasRenderingContext2D.prototype.createImageData = function (...args) {
      if (!this.canvas.isConnected) {
        CanvasRenderingContext2D.prototype.createImageData = original;
        throw Error('unavailable relief buffer');
      }

      return original.apply(this, args);
    };
  });
  const tower = tab(page, 'Taste evolution 3D');
  await tower.click();
  await expect(page.getByRole('alert')).toBeVisible();
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '39');
  await tower.click();
  await page.getByRole('button', { name: /retry|try again/i }).click();
  await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-points', '39');
});
