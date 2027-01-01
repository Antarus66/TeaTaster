import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

import { serveCatalog } from '#storybook/static.mjs';

test.beforeEach(serveCatalog);

async function open(page, id, locale = 'en') {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=pages-' + id + '&globals=locale:' + locale,
  );
  await expect(page.getByRole('tab', { name: /Full wheel|Повне коло/ })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

const tab = (page, name) => page.getByRole('tab', { name, exact: true });

test('the header keeps the wordmark above panel titles and the wheel name in one font', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'live-tasting--cloudy-guest');
  const brand = page.locator('header .brand');
  const picker = page.getByRole('button', { name: 'Wheel: Cloudy Mountains', exact: true });
  const label = picker.getByText('Wheel: Cloudy Mountains', { exact: true });
  const fontSize = (node) => node.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await expect(label).toBeVisible();
  await expect(label).toHaveCSS('font-family', /^system-ui/);
  expect(await fontSize(brand)).toBeGreaterThan(await fontSize(page.locator('.details h2')));

  for (const width of [1261, 1024, 941, 761, 760, 471, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(picker).toBeInViewport({ ratio: 1 });
    const tabs = await page.getByRole('tablist').first().boundingBox();
    const button = await picker.boundingBox();
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.x >= tabs.x + tabs.width || button.y + button.height <= tabs.y).toBe(true);
    await expect(label).toBeVisible({ visible: width > 370 });
    const clipped = await label.evaluate(
      (el) => el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight,
    );
    expect(clipped, `Wheel label at ${width}px`).toBe(false);
  }
});

test('direct tower transition and reversal keep one interactive surface', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'live-tasting--spring-wheel');
  const wheel = page.locator('[data-editable=true]');
  await expect(wheel).toBeVisible();
  const stage = page.locator('[data-ready]');
  await tab(page, 'Taste evolution 3D').click();
  await expect(wheel).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Remove / })).toHaveCount(0);
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await expect.poll(async () => Number(await stage.getAttribute('data-lift'))).toBeGreaterThan(0);
  await tab(page, 'Full wheel').click();
  await expect(stage).toHaveAttribute('data-ready', 'moving');
  await tab(page, 'Taste profile').click();
  await expect(stage).toHaveAttribute('data-ready', '2d');
  await expect(stage).toHaveAttribute('data-lift', /^0(\.0+)?$/);
  await tab(page, 'Taste evolution 3D').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stage).toHaveAttribute('data-ready', '3d');
  await expect(page.getByRole('checkbox', { name: 'Names' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Infusions' })).toBeChecked();
  await tab(page, 'Full wheel').click();
  await expect(wheel).toBeVisible();
  await expect(page.locator('[data-ring]')).toHaveCount(142);
  await expect(page.getByRole('table')).toHaveCount(0);
});

test('unavailable canvas leaves the tracing table and the original wheel operable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'live-tasting--spring-wheel');
  await expect(page.locator('[data-aroma-wheel]')).toBeVisible();
  await page.evaluate(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === '2d' ? null : get.call(this, type, ...args);
    };
  });
  await tab(page, 'Taste profile').click();
  await expect(page.getByText(/The profile could not be displayed/)).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await tab(page, 'Full wheel').click();
  await expect(page.locator('[data-editable=true]')).toBeVisible();
});

for (const locale of ['en', 'ua']) {
  test(
    'tower remains accessible at phone, landscape and tablet sizes in ' + locale,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await open(page, 'live-tasting--spring-tower', locale);
      await expect(page.locator('[data-ready="3d"]')).toBeVisible();

      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [470, 600],
        [471, 600],
        [740, 360],
        [760, 520],
        [761, 520],
        [768, 1024],
        [1024, 768],
        [1440, 900],
      ]) {
        await page.setViewportSize({ width, height });
        await expect
          .poll(() =>
            page.evaluate(() => [
              document.documentElement.scrollWidth,
              document.documentElement.scrollHeight,
            ]),
          )
          .toEqual([width, height]);
        const offsets = await page.locator('header [role=tab]').evaluateAll((buttons) =>
          buttons.map((button) => {
            const range = document.createRange();
            range.selectNodeContents(
              document.createTreeWalker(button, NodeFilter.SHOW_TEXT).nextNode(),
            );
            const text = range.getBoundingClientRect();
            const tab = button.getBoundingClientRect();

            return Math.abs(text.left + text.width / 2 - tab.left - tab.width / 2);
          }),
        );
        expect(offsets).toHaveLength(3);
        expect(Math.max(...offsets)).toBeLessThanOrEqual(1);

        for (const el of [
          page.getByRole('tab', {
            name: locale === 'ua' ? 'Розвиток смаку 3D' : 'Taste evolution 3D',
            exact: true,
          }),
          page.getByRole('button', { name: /Reset view|Початковий вигляд/ }),
          page.locator('[data-ready="3d"]'),
        ]) {
          await expect(el).toBeInViewport({ ratio: 0.99 });
        }

        await expect(page.getByRole('table')).toBeVisible();
      }

      const violations = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(violations.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    },
  );
}

test.describe('native gestures', () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });

  test('a pinch zooms the browser while one finger only turns the tower', async ({
    page,
    context,
  }) => {
    await open(page, 'live-tasting--spring-tower');
    const stage = page.locator('[data-ready="3d"]');
    const canvas = stage.locator('canvas');
    await expect(canvas).toBeVisible();
    const client = await context.newCDPSession(page);
    const { x: left, y: top, width, height } = await canvas.boundingBox();
    const x = Math.round(left + width / 2);
    const y = Math.round(top + height / 2);
    const before = await stage.getAttribute('data-angle');
    const touch = (type, touchPoints) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints });
    const fingers = (distance) => [
      { id: 0, x: x - distance, y },
      { id: 1, x: x + distance, y },
    ];
    await touch('touchStart', fingers(40));

    for (const distance of [50, 65, 80, 95, 110]) {
      await touch('touchMove', fingers(distance));
      await page.evaluate(() => new Promise(requestAnimationFrame));
    }

    await touch('touchEnd', []);
    await expect.poll(() => page.evaluate(() => visualViewport.scale)).toBeGreaterThan(1.1);
    await expect(stage).toHaveAttribute('data-angle', before);
    await expect(stage).toHaveAttribute('data-zoom', '1.00');
    await client.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
    await expect.poll(() => page.evaluate(() => visualViewport.scale)).toBe(1);
    await touch('touchStart', [{ x, y }]);
    await touch('touchMove', [{ x: x + 68, y: y + 11 }]);
    await touch('touchEnd', []);
    await expect(stage).not.toHaveAttribute('data-angle', before);
    await expect(stage).toHaveAttribute('data-zoom', '1.00');
  });
});

test('Ripple pools follows edits and keeps its rim in both projections', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'tasting-wheels--ripple-pools');
  const wheel = tab(page, 'Full wheel');
  const note = page.locator('[data-artwork=ripple] [data-id="mown-grass"]');
  const stage = page.locator('[data-ready="2d"]');

  async function profile(points) {
    await tab(page, 'Taste profile').click();
    await expect(stage).toHaveAttribute('data-points', String(points));
    await expect(stage.locator('[data-artwork]')).toHaveAttribute('data-artwork', 'ripple');
    return stage.locator('canvas').evaluate((canvas) => canvas.toDataURL());
  }

  await expect(page.locator('[data-trigger=gallery]')).toHaveAccessibleName('Wheel: Ripple pools');
  await expect(note).toHaveAttribute('aria-pressed', 'false');
  const before = await profile(4);
  await wheel.click();
  await note.press('5');
  const added = await profile(5);
  expect(added !== before).toBe(true);
  await wheel.click();
  await note.press('2');
  const changed = await profile(5);
  expect(changed !== added).toBe(true);
  await wheel.click();
  await note.press('Enter');
  await expect(page.getByRole('slider')).toBeVisible();
  await page.getByRole('slider').press('Escape');
  await page.getByRole('button', { name: /Remove Freshly cut grass/i }).click();
  expect((await profile(4)) === before).toBe(true);
  await tab(page, 'Taste evolution 3D').click();
  const tower = page.locator('[data-ready="3d"]');
  await expect(tower.locator('[data-artwork]')).toHaveAttribute('data-artwork', 'ripple');
  await tab(page, 'Taste profile').click();
  await expect(stage.locator('[data-artwork]')).toHaveAttribute('data-artwork', 'ripple');
});
