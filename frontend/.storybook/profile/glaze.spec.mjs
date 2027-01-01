import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page, story) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--' + story,
  );
}

test('Glazed Cup keeps the plan and the same infusion through unavailable WebGL and retry', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2' && !document.body.hasAttribute('data-enable-3d')) return null;

      return context.call(this, type, ...args);
    };
  });
  await open(page, 'pearl-trails');
  const profile = page.locator('[data-ready="2d"]');
  await expect(profile).toHaveAttribute('data-points', '39');
  const tabs = page.getByRole('tab');
  await tabs.last().click();
  await expect(page.getByRole('alert')).toBeVisible();
  await tabs.nth(1).click();
  await expect(profile).toHaveAttribute('data-points', '39');
  await page.locator('body').evaluate((body) => body.setAttribute('data-enable-3d', ''));
  await tabs.last().click();
  await page.getByRole('button', { name: 'Retry' }).click();
  const tower = page.locator('[data-ready="3d"]');
  await expect(tower).toHaveAttribute('data-points', '39');
  await tower.locator('[data-level="3"]').click();
  const layer = tower.locator('canvas[aria-hidden]');
  await layer.evaluate((el) =>
    el.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(tower.locator('[data-level="3"]')).toHaveAttribute('aria-pressed', 'true');
  await tabs.nth(1).click();
  await expect(profile).toHaveAttribute('data-points', '8');
  await expect(page.locator('canvas[aria-hidden]')).toHaveCount(0);
  await tabs.first().click();
  await expect(page.locator('svg[data-flowing=true]')).toBeVisible();
});

test('the glazed surface follows camera controls and releases a drag without selecting a pearl', async ({
  page,
}) => {
  await open(page, 'glaze-ribbons');
  const tower = page.locator('[data-ready="3d"]');
  const canvas = tower.locator('canvas[role=img]');
  await expect(tower).toHaveAttribute('data-points', '39');
  await expect(tower.locator('[data-level]')).toHaveCount(6);
  await canvas.press('ArrowRight');
  await canvas.press('=');
  await expect(tower).toHaveAttribute('data-angle', '0.49');
  await expect(tower).toHaveAttribute('data-zoom', '1.18');
  const box = await canvas.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 55, y + 12, { steps: 4 });
  await page.mouse.up();
  await expect(tower).not.toHaveAttribute('data-angle', '0.49');
  await expect(tower).toHaveAttribute('data-labels', '9');
  await canvas.press('Home');
  await expect(tower).toHaveAttribute('data-angle', '0.28');
  await expect(tower).toHaveAttribute('data-zoom', '1.00');
});

test('Shino keeps the selected ridge and table through context loss and retry', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2') window.kilnCanvas = this;

      return context.call(this, type, ...args);
    };
  });
  await open(page, 'kiln-freckles');
  const tower = page.locator('[data-surface="kiln-freckles"]');
  await expect(tower).toHaveAttribute('data-points', '43', { timeout: 15000 });
  const names = page.getByRole('checkbox', { name: 'Names', exact: true });
  await expect(names).toBeChecked();
  await names.uncheck();
  const level = tower.locator('[data-level="3"]');
  await level.click();
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() =>
    window.kilnCanvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  );
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(level).toHaveAttribute('aria-pressed', 'true', { timeout: 15000 });
  await expect(names).not.toBeChecked();
});

test('empty Shino lifts from the plan onto its 3D saucer on desktop and phone', async ({
  page,
}) => {
  const layouts = [
    { width: 1100, height: 740, locale: 'en', empty: 'No aromas selected' },
    { width: 390, height: 844, locale: 'ua', empty: 'Ароматів не вибрано' },
  ];

  for (const { width, height, locale, empty } of layouts) {
    await page.setViewportSize({ width, height });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--shino-empty' +
        '&args=view:profile&globals=locale:' +
        locale,
    );
    const plan = page.locator('[data-ready="2d"]');
    const tabs = page.getByRole('tab');
    await expect(plan.getByText(empty, { exact: true })).toBeVisible();
    await expect(plan.locator('svg[data-artwork="shino"]')).toBeVisible();
    await tabs.last().click();

    const saucer = page.locator('[data-ready="3d"][data-surface="shino-saucer"]');
    const canvas = saucer.getByRole('img');
    await expect(saucer.getByText(empty, { exact: true })).toBeVisible({ timeout: 15000 });
    await expect(saucer).toHaveAttribute('data-points', '0');
    await expect(saucer.locator('[data-level]')).toHaveCount(0);
    await expect(saucer.locator('svg[data-artwork="shino"]')).toBeHidden();
    const centerAlpha = await canvas.evaluate(
      (el) => el.getContext('2d').getImageData(el.width / 2, el.height / 2, 1, 1).data[3],
    );
    expect(centerAlpha).toBe(255);
    await canvas.press('ArrowRight');
    await expect(saucer).toHaveAttribute('data-angle', '-0.45');
    await tabs.nth(1).click();
    await expect(plan.locator('svg[data-artwork="shino"]')).toBeVisible();
  }
});

test('the directional Shino cup keeps its measured levels during orbit and zoom', async ({
  page,
}) => {
  await open(page, 'shino-open-cup');
  const cup = page.locator('[data-surface="kiln-freckles"]');
  await expect(cup).toHaveAttribute('data-points', '19', { timeout: 15000 });
  const canvas = cup.locator('canvas[role=img]');
  await expect(cup.locator('[data-level]')).toHaveCount(5);
  const third = cup.locator('[data-level="3"]');
  await third.click();
  await canvas.press('ArrowRight');
  await expect(cup).toHaveAttribute('data-angle', '-0.45');
  await canvas.press('ArrowUp');
  await canvas.press('=');
  await expect(cup).toHaveAttribute('data-zoom', '1.18');
  await canvas.press('Home');
  await expect(cup).toHaveAttribute('data-zoom', '1.00');
  await expect(cup).toHaveAttribute('data-angle', '-0.66');
  await expect(third).toHaveAttribute('aria-pressed', 'true');
  await expect(cup).toHaveAttribute('data-points', '19');
});

test('Shino gallery keeps the stationary wheel for touch, focus, reduced motion and unavailable 3D', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type === 'webgl2') {
        document.body.dataset.attemptedKiln = 'true';
        return null;
      }

      return original.call(this, type, ...args);
    };
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-style-gallery--free',
  );
  const card = page.locator('[data-choose=shino]');
  const preview = card.locator('[data-preview=shino]');
  const canvas = preview.locator('canvas');
  await card.focus();
  await expect(canvas).toHaveCount(0);
  await preview.hover();
  await expect(canvas).toHaveCount(0);
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await preview.dispatchEvent('pointerover', { pointerType: 'touch' });
  await expect(canvas).toHaveCount(0);
  await preview.hover();
  await expect(page.locator('body')).toHaveAttribute('data-attempted-kiln', 'true');
  await expect(canvas).toHaveCount(0);
  await expect(preview.locator('[data-names]')).toBeVisible();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(card).toBeVisible();
  await expect(preview).toBeHidden();
  await expect(card.locator('svg[data-artwork=shino]:visible')).toHaveCount(1);
});

test('Shino uses the wheel glaze under the petals and uploads that same tile in 3D', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (source, ...args) {
      if (
        this.canvas.matches('canvas[role=img]') &&
        source instanceof HTMLCanvasElement &&
        source.width === 432
      ) {
        window.ground = source;
      }

      return draw.call(this, source, ...args);
    };
    const gl = WebGL2RenderingContext.prototype;
    const upload = gl.texSubImage2D;
    gl.texSubImage2D = function (...args) {
      if (window.ground && args.includes(window.ground)) window.sharedGlaze = true;

      return upload.apply(this, args);
    };
  });
  await open(page, 'shino-profile');
  await expect(page.locator('[data-surface="painted-petals"]')).toHaveAttribute('data-points', '8');
  const finish = await page
    .locator('[data-artwork=shino]')
    .first()
    .evaluate(async (wheel) => {
      const source = new Image();
      source.src = wheel.querySelector('[data-bridge] image').href.baseVal;
      await source.decode();
      const ctx = document.createElement('canvas').getContext('2d');
      // Compare an untouched square in the middle of the extended glaze with the original sky.
      ctx.drawImage(source, 1084, 893, 48, 48, 0, 0, 48, 48);
      const sky = ctx.getImageData(0, 0, 48, 48).data;
      const floor = window.ground.getContext('2d').getImageData(192, 192, 48, 48).data;
      const cracks = new Image();
      cracks.src = wheel.querySelector('pattern image[href^="data:image/png"]').href.baseVal;
      await cracks.decode();
      ctx.clearRect(0, 0, 128, 128);
      ctx.drawImage(cracks, 0, 0);
      const detail = ctx.getImageData(0, 0, 128, 128).data;
      let visible = 0;

      for (let i = 0; i < detail.length; i += 4) {
        if (detail[i] !== detail[i + 1] || detail[i] !== detail[i + 2]) {
          throw Error('Coloured wheel overlay');
        }

        if (detail[i + 3]) visible++;
      }

      return { match: sky.every((value, i) => value === floor[i]), visible };
    });
  expect(finish.match).toBe(true);
  expect(finish.visible).toBeGreaterThan(0);
  expect(finish.visible).toBeLessThan(128 * 128);
  await page.getByRole('tab').last().click();
  await expect(page.locator('[data-surface="kiln-freckles"]')).toBeVisible({ timeout: 15000 });
  expect(await page.evaluate(() => window.sharedGlaze)).toBe(true);
});

test('Shino keeps the petals and cup usable when the glaze cannot decode', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = async function () {
      throw new Error('Failed to decode');
    };
  });
  await open(page, 'shino-profile');
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '8');
  await page.getByRole('tab').last().click();
  await expect(page.locator('[data-surface="kiln-freckles"]')).toHaveAttribute(
    'data-points',
    '43',
    { timeout: 15000 },
  );
  await expect(page.getByRole('alert')).toHaveCount(0);
});
