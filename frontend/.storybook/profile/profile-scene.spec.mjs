import { expect, test } from '@playwright/test';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page, story) {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--' + story,
  );
  await page.locator('[role=tabpanel]').waitFor();
  await page.evaluate(() => document.fonts.ready);
}

test('the projected wheel keeps fitted text, tips and a clear centre even with the tile missing', async ({
  page,
}) => {
  let failed = false;
  await page.route(/paper-fibre.*png/, (route) => {
    failed = true;
    return route.abort();
  });
  await open(page, 'levels');
  const stage = page.locator('[data-ready="2d"]');
  await expect(stage).toHaveAttribute('data-points', '6');
  await expect(stage.locator('[data-ring=outer]')).toHaveCount(120);
  await expect(stage.locator('[data-family] text[font-size="28"]')).toHaveCount(14);
  await expect(stage.locator('[data-ring=outer] text[font-size="22"]')).toHaveCount(120);
  const selected = stage.locator('[data-id="0"]');
  await expect(selected.locator('text')).toHaveCSS('font-weight', '700');
  await expect(selected.locator('path').first()).toHaveCSS('fill-opacity', '0.86');
  await expect(selected.locator('path').last()).toHaveCSS('fill-opacity', '0');
  await expect(stage.locator('[data-selected=false] > path').first()).toHaveCSS(
    'fill-opacity',
    '0.18',
  );
  const grain = await stage.locator('[data-projection]').evaluate((el) => {
    const mask = getComputedStyle(el, '::after');
    return [mask.maskImage, mask.pointerEvents, mask.mixBlendMode];
  });
  expect(grain[0]).toContain('55.28%');
  expect(grain[0]).toContain('92.45%');
  expect(grain.slice(1)).toEqual(['none', 'luminosity']);
  await expect.poll(() => failed).toBe(true);
});

test('the first infusion stays on the wheel through orbit and zoom', async ({ page }) => {
  await open(page, 'first-infusion');
  const stage = page.locator('[data-ready="3d"]');
  const canvas = stage.locator('canvas');
  const first = stage.locator('[data-level="1"]');
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');

  for (const key of [null, 'ArrowRight', '=']) {
    if (key) await canvas.press(key);

    // Locate the level-one Lemon on the transformed disk independently of the canvas.
    const position = await stage.evaluate((el) => {
      const disk = el.querySelector('[style*="matrix("]');
      const matrix = new DOMMatrix(getComputedStyle(disk).transform);
      const sectors = [...el.querySelectorAll('[data-ring=outer]')];
      const slot = sectors.findIndex((sector) => sector.dataset.id === '0');
      const angle = ((slot + 0.5) * 2 * Math.PI) / sectors.length;
      const radius = (171 / 5) * (1060 / 674);
      const point = matrix.transformPoint({
        x: radius * Math.sin(angle),
        y: -radius * Math.cos(angle),
      });

      return { x: el.clientWidth / 2 + point.x, y: el.clientHeight / 2 + point.y };
    });
    await canvas.hover({ position });
    await expect(stage.locator('output')).toContainText('Lemon');
    await expect(stage.locator('output')).toContainText('Intensity 1 of 5');
  }
});

test('both label sets toggle independently, and orbit, zoom and reset preserve selection', async ({
  page,
}) => {
  await open(page, 'tower');
  const scene = page.locator('[data-ready="3d"]');
  await expect(scene).toHaveAttribute('data-labels', '20');
  await expect(scene.locator('[data-level]')).toHaveCount(6);
  await page.getByLabel('Names', { exact: true }).uncheck();
  await expect(scene).toHaveAttribute('data-labels', '0');
  await expect(scene.locator('[data-level]')).toHaveCount(6);
  await page.getByLabel('Infusions', { exact: true }).uncheck();
  await page.getByLabel('Names', { exact: true }).check();
  await expect(scene).toHaveAttribute('data-labels', '20');
  await expect(scene.locator('[data-level]')).toHaveCount(0);
  await page.getByLabel('Infusions', { exact: true }).check();
  const level = scene.locator('[data-level="3"]');
  await level.press('Enter');
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  const canvas = scene.locator('canvas');
  await canvas.press('ArrowRight');
  await expect(scene).toHaveAttribute('data-angle', '-0.45');
  await canvas.press('=');
  await expect(scene).toHaveAttribute('data-zoom', '1.18');
  await canvas.press('Home');
  await expect(scene).toHaveAttribute('data-angle', '-0.66');
  await expect(scene).toHaveAttribute('data-zoom', '1.00');
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  const bounds = await canvas.boundingBox();
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 110, y + 45);
  await expect(scene).toHaveAttribute('data-angle', '0.55');
  await page.mouse.move(x, y);
  await page.mouse.up();
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  await expect(scene.locator('output')).toHaveCount(0);
});

test('a direct sweep reverses from the visible pose, and a motion preference change stops it', async ({
  page,
}) => {
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await open(page, 'transition');
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  const tabs = page.getByRole('tab');
  await tabs.nth(2).click();
  const stage = page.locator('[data-ready]');
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await page.clock.fastForward(1600);
  await expect.poll(async () => Number(await stage.getAttribute('data-lift'))).toBeGreaterThan(0.1);
  await expect(stage).toHaveAttribute('data-unfold', '1.000');
  await page.clock.fastForward(1000);
  await expect(stage).toHaveAttribute('data-ready', '3d');
  await stage.locator('canvas').press('ArrowRight');
  await tabs.first().click();
  await page.clock.fastForward(600);
  await expect.poll(async () => Number(await stage.getAttribute('data-lift'))).toBeLessThan(0.9);
  // Hold the frame while React commits the reversal, even on a busy runner.
  const before = await stage.getAttribute('data-lift');
  expect(Number(before)).toBeGreaterThan(0);
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  expect(await stage.getAttribute('data-lift')).toBe(before);
  await page.clock.fastForward(1000);
  await expect(stage).toHaveAttribute('data-ready', '3d');
  await expect(stage).toHaveAttribute('data-angle', '-0.45');
  await tabs.first().click();
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).toHaveCount(0);
  await tabs.nth(1).click();
  await expect(stage).toHaveAttribute('data-ready', '2d');
  await expect(stage).toHaveAttribute('data-lift', '0.000');
  await expect(page.locator('[data-level]')).toHaveCount(0);
});

test('Mountain fan folds land on their own profile sectors and reverse in place', async ({
  page,
}) => {
  const start = new Date('2026-01-01T12:00:00Z');
  await page.clock.install({ time: start });
  await open(page, 'mountain-fan');
  await page.clock.pauseAt(new Date(start.getTime() + 60_000));
  const tabs = page.getByRole('tab');
  const stage = page.locator('[data-ready]');
  const fan = page.locator('[data-artwork="mountain"]');
  const sectors = () =>
    fan.locator('[data-category]:has([data-bead])').evaluateAll((folds) =>
      folds.map((fold) => ({
        id: fold.dataset.category,
        color: fold.querySelector('path').getAttribute('fill'),
        angle: fold.transform.baseVal.getItem(0).angle,
        beads: Array.from(fold.querySelectorAll('[data-bead]'), (bead) => ({
          id: bead.dataset.bead,
          angle: bead.transform.baseVal.getItem(0).angle,
        })),
      })),
    );
  const initial = await sectors();
  expect(initial).toHaveLength(16);
  await tabs.nth(1).click();
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await page.clock.fastForward(380);
  await expect.poll(async () => (await sectors())[0].angle).toBeGreaterThan(initial[0].angle);
  const midway = await sectors();
  const slots = await fan
    .locator('[data-slot]')
    .evaluateAll((nodes) =>
      Object.fromEntries(nodes.map((node) => [node.dataset.slot, Number(node.dataset.angle)])),
    );
  await page.clock.fastForward(380);
  await expect(fan.locator('[role="img"][data-category]:has([data-bead])').first()).toBeAttached();
  const landed = await sectors();
  await expect(stage).toHaveAttribute('data-unfold', '0.000');
  // Check every aroma against the measured slots, independently of the fold layout.
  expect(landed).toHaveLength(14);
  const checked = new Set();

  for (const [i, fold] of initial.entries()) {
    if (!(fold.beads[0].id in slots)) continue;

    const target = landed[i];
    expect(midway[i].id).toBe(fold.id);
    expect(midway[i].color).toBe(fold.color);
    expect(target.id).toBe(fold.id);
    expect(target.color).toBe(fold.color);
    expect(midway[i].angle).toBeCloseTo((fold.angle + target.angle) / 2);

    for (const [j, bead] of fold.beads.entries()) {
      expect(target.angle + target.beads[j].angle).toBeCloseTo(slots[bead.id]);
      checked.add(bead.id);
    }
  }

  expect(checked.size).toBe(120);
  await page.clock.fastForward(200);
  await expect(stage).toHaveAttribute('data-ready', '2d');
  expect(await sectors()).toEqual(landed);
  await tabs.first().click();
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await page.clock.fastForward(580);
  await expect.poll(sectors).toEqual(midway);
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  expect(await sectors()).toEqual(midway);
  await page.clock.fastForward(380);
  await expect.poll(sectors).toEqual(landed);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).toHaveAttribute('data-ready', '3d');
  await tabs.first().click();
  await expect(stage).toHaveCount(0);
  expect(await sectors()).toEqual(initial);
});

test.describe('phone', () => {
  test.use({ hasTouch: true, deviceScaleFactor: 2 });

  test('a touch hint remains bounded and is dismissed on resize and view change', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 460 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'third-infusion');
    const stage = page.locator('[data-ready="2d"]');
    await expect(stage).toHaveAttribute('data-points', '8');
    const canvas = stage.locator('canvas');
    const bounds = await canvas.boundingBox();
    // Raspberry is the first sector. Its Spring Mist score is unset.
    const angle = Math.PI / 120;
    const r = (171 * 0.8 * Math.min(bounds.width, bounds.height)) / 674;
    const x = bounds.width / 2 + r * Math.sin(angle);
    const y = bounds.height / 2 - r * Math.cos(angle);
    await canvas.tap({ position: { x, y } });
    const hint = page.locator('output');
    await expect(hint).toContainText('Raspberry');
    await expect(hint).toContainText('Intensity unset, shown at 4 of 5');
    await expect(hint).toBeInViewport({ ratio: 1 });
    await page.setViewportSize({ width: 320, height: 400 });
    await expect(hint).toHaveCount(0);
    await page.getByRole('tab').last().tap();
    await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-labels', '1');
    await page.locator('[data-level="6"]').tap();
    await expect(page.locator('[data-level="6"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(hint).toHaveCount(0);
  });
});

test('an unavailable drawing is recoverable and the full wheel stays available', async ({
  page,
}) => {
  await open(page, 'tower');
  await page.locator('canvas').evaluate((el) => el.dispatchEvent(new Event('contextlost')));
  await expect(page.getByRole('alert')).toContainText('The profile could not be displayed');
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-points', '42');
  await page.locator('canvas').evaluate((el) => el.dispatchEvent(new Event('contextlost')));
  await page.getByRole('tab').first().click();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('[data-aroma-wheel]')).toBeVisible();
});

for (const [locale, width, allLabel] of [
  ['en', 1440, 'All'],
  ['ua', 390, 'Усі'],
]) {
  test(`3D All restores every infusion in ${locale}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(
      `http://catalog.local/iframe.html?viewMode=story&id=organisms-profile-scene--tower&globals=locale:${locale}`,
    );
    const stage = page.locator('[data-ready="3d"]');
    const all = stage.getByRole('button', { name: allLabel, exact: true });
    const third = stage.locator('[data-level="3"]');
    await expect(all).toBeDisabled();
    await third.click();
    await expect(third).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toBeEnabled();
    await all.focus();
    await all.press('Enter');
    await expect(all).toBeDisabled();
    await expect(third).toHaveAttribute('aria-pressed', 'false');
    const button = await all.boundingBox();
    expect(button.x).toBeGreaterThanOrEqual(0);
    expect(button.x + button.width).toBeLessThanOrEqual(width);
  });
}
