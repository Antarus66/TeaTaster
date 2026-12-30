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
        if (data[i] !== 255) continue;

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
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2' && !document.body.hasAttribute('data-enable-3d')) return null;

      return get.call(this, type, ...args);
    };
  });
  const tower = tab(page, 'Taste evolution 3D');
  await tower.click();
  await expect(page.getByRole('alert')).toBeVisible();
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '39');
  await tower.click();
  await page.locator('body').evaluate((body) => body.setAttribute('data-enable-3d', ''));
  await page.getByRole('button', { name: /retry|try again/i }).click();
  await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-points', '39');
});

test('Ink rim keeps full detail during orbit, resizes and releases the active surface', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (this.canvas.isConnected && source instanceof HTMLCanvasElement) {
        this.canvas.surface = source;
      }

      return draw.call(this, source, ...args);
    };
  });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--ink-rim',
  );
  const stage = page.locator('[data-ready="3d"]');
  await expect(stage).toHaveAttribute('data-points', '39');
  await page.evaluate(() => document.fonts.ready);
  const canvas = stage.locator('canvas[role=img]');
  const size = () => canvas.evaluate((el) => [el.surface.width, el.surface.height]);
  const initial = await size();
  expect(initial[0]).toBeGreaterThan(900);
  const surface = await canvas.evaluateHandle((el) => el.surface);
  const box = await canvas.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const still = await canvas.screenshot();
  await page.mouse.move(x, y);
  await page.mouse.down();

  for (const delta of [34, 68, 102]) {
    const angle = await stage.getAttribute('data-angle');
    await page.mouse.move(x + delta, y + delta / 2);
    await expect(stage).not.toHaveAttribute('data-angle', angle);
    expect(await size()).toEqual(initial);
  }

  const held = await canvas.screenshot();
  await page.mouse.up();
  expect(held.equals(still)).toBe(false);
  expect(held.equals(await canvas.screenshot())).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(size).not.toEqual(initial);
  expect(await canvas.evaluate((el, original) => el.surface === original, surface)).toBe(true);
  await surface.evaluate((el) =>
    el.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
  );
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: /retry|try again/i }).click();
  await expect(stage).toHaveAttribute('data-points', '39');
  const replacement = await canvas.evaluateHandle((el) => el.surface.getContext('webgl2'));
  await tab(page, 'Taste profile').click();
  await expect.poll(() => replacement.evaluate((gl) => gl.isContextLost())).toBe(true);
});

test('changing the crest illustration changes the tops and leaves the horizon plain', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });

  async function views(color) {
    await open(page);
    // Replace just the painted canvases during upload, keeping geometry and light fixed.
    await page.evaluate((ink) => {
      const gl = WebGL2RenderingContext.prototype;
      const upload = gl.texSubImage2D;
      gl.texSubImage2D = function (...args) {
        const image = args.at(-1);

        if (image instanceof HTMLCanvasElement && image.width === 1024 && image.height === 1024) {
          const pen = image.getContext('2d');
          pen.resetTransform();
          pen.fillStyle = ink;
          pen.fillRect(0, 0, image.width, image.height);
        }

        return upload.apply(this, args);
      };
    }, color);
    await tab(page, 'Taste evolution 3D').click();
    const canvas = page.locator('[data-ready="3d"][data-points="39"] canvas[role=img]');
    await canvas.press('ArrowUp');
    const top = await canvas.evaluate((el) => el.toDataURL());

    for (let i = 0; i < 4; i++) await canvas.press('ArrowDown');

    const side = await canvas.evaluate((el) => el.toDataURL());
    return { top, side };
  }

  const red = await views('red');
  const blue = await views('blue');
  expect(red.top === blue.top).toBe(false);
  expect(red.side === blue.side).toBe(true);
});
