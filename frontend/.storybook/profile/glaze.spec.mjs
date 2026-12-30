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
  await expect(names).not.toBeChecked();
  await names.check();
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
  await expect(names).toBeChecked();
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
