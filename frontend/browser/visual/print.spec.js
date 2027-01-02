const { expectWheelPaper } = require('#browser/shared/wheelPaper.js');
const { test, expect } = require('#browser/shared/api/traffic.js');

const { roomDefault } = require('#browser/shared/fixture.js');

test.beforeEach(async ({ page }) => roomDefault(page));

test('printed labels fit in all weights and languages', async ({ page }, info) => {
  await page.setViewportSize({ width: 1150, height: 1130 });
  await page.goto('/new-degustation');
  const svg = page.locator('svg[data-aroma-wheel]');
  await expect(svg.locator('[data-ring]')).toHaveCount(142);

  for (const lang of ['en', 'ua']) {
    if (lang === 'ua') {
      await page.getByLabel('Switch language').click();
      await page.getByRole('menuitem', { name: 'Українська' }).click();
      await expect(page.getByRole('menuitem', { name: 'Українська' })).toHaveCount(0);
    }

    await page.locator('#basic-menu').waitFor({ state: 'hidden' });
    await svg.screenshot({ path: info.outputPath(lang + '.png') });

    for (const weight of ['450', '525', '700']) {
      await page.evaluate(
        async ({ weight, text }) => {
          await document.fonts.load(weight + ' 16px "Source Sans 3"', text);
        },
        { weight, text: lang === 'ua' ? 'Ягоди' : 'Berries' },
      );
      const conflicts = await svg.evaluate((el, w) => {
        // Separating-axis test on oriented text rectangles in screen coordinates.
        const labels = [...el.querySelectorAll('text')].map((t) => {
          if (t.closest('[data-ring]')) t.style.fontWeight = w;

          const { x, y, width, height } = t.getBBox();
          const points = [
            [x, y],
            [x + width, y],
            [x + width, y + height],
            [x, y + height],
          ].map(([a, b]) => new DOMPoint(a, b).matrixTransform(t.getScreenCTM()));

          return { points, name: t.textContent };
        });
        const conflicts = [];

        for (const [i, a] of labels.entries()) {
          for (const b of labels.slice(i + 1)) {
            const separate = [a, b].some(({ points: p }) =>
              [0, 1].some((k) => {
                const dx = p[k + 1].x - p[k].x;
                const dy = p[k + 1].y - p[k].y;
                const project = ({ x, y }) => dx * x + dy * y;
                const u = a.points.map(project);
                const v = b.points.map(project);

                return Math.max(...u) <= Math.min(...v) || Math.max(...v) <= Math.min(...u);
              }),
            );

            if (!separate) conflicts.push([a.name, b.name]);
          }
        }

        return conflicts;
      }, weight);
      await svg
        .locator('text')
        .evaluateAll((nodes) => nodes.forEach((n) => n.style.removeProperty('font-weight')));
      expect.soft(conflicts).toEqual([]);
    }
  }
});

test('paper stays behind all controls', async ({ page }, info) => {
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(142);
  await expect(page.locator('.workspace')).toHaveCSS('background-image', 'none');
  await expect(page.locator('.panel')).toHaveCount(2);
  await page.screenshot({ path: info.outputPath('paper.png') });
  await page.getByLabel('Switch language').click();
  await expect(page.getByRole('menuitem', { name: 'Українська' })).toBeVisible();
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 720 } });

  test('focus, adjacent taps and resize', async ({ page }) => {
    await page.goto('/new-degustation');
    const svg = page.locator('svg[data-aroma-wheel]');
    await expectWheelPaper(svg);
    await svg.getByLabel('Fruits', { exact: true }).dispatchEvent('click');
    await expect(svg.locator('[data-category][role=button]')).toHaveCount(0);

    for (const name of ['Lemon', 'Lime']) {
      const label = svg.getByLabel(name, { exact: true }).first().locator('text');
      const box = await label.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(label).toHaveCSS('font-weight', '700');
      await expect(label).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
      await expect(svg.getByLabel(name, { exact: true }).first()).toHaveCSS(
        'outline-style',
        'none',
      );
    }

    await expect(svg.locator('[aria-pressed=true]')).toHaveCount(2);
    await expect(page.getByLabel('Overview')).toHaveCount(0);
    await page.setViewportSize({ width: 720, height: 375 });
    await expect(svg.locator('[aria-pressed=true]')).toHaveCount(2);
  });
});

test('all choices fit with scrolling tray', async ({ page }, info) => {
  await page.goto('/new-degustation');
  await expect(page.locator('[data-ring]')).toHaveCount(142);
  await page
    .locator('[data-ring]')
    .evaluateAll((nodes) =>
      nodes.forEach((n) => n.dispatchEvent(new MouseEvent('click', { bubbles: true }))),
    );
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(142);

  for (const lang of ['en', 'ua']) {
    if (lang === 'ua') {
      await page.getByLabel('Switch language').click();
      await page.getByRole('menuitem', { name: 'Українська' }).click();
      await page.locator('#basic-menu').waitFor({ state: 'hidden' });
    }

    for (const [width, height] of [
      [1440, 900],
      [900, 1200],
      [375, 720],
      [720, 375],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('svg[data-aroma-wheel]')).toHaveCount(1);
      await expect(page.locator('header')).toBeInViewport();
      const tray = page.locator('.tray');
      await expect
        .poll(() =>
          tray.evaluate((list) => {
            const wheel = document.querySelector('svg[data-aroma-wheel]').getBoundingClientRect();
            const panel = list.getBoundingClientRect();
            const controls = document
              .querySelector('.workspace label:has(input[type=checkbox])')
              .getBoundingClientRect();
            const wide = matchMedia('(min-width: 1121px) and (min-height: 491px)').matches;

            if (
              (!wide && controls.bottom > panel.top) ||
              controls.top < document.querySelector('header').getBoundingClientRect().bottom
            ) {
              return false;
            }

            if (
              wheel.left < 0 ||
              wheel.right > innerWidth ||
              wheel.top < 48 ||
              wheel.bottom > innerHeight
            ) {
              return false;
            }

            if (wide) return controls.right <= wheel.left && panel.left >= wheel.right;

            return innerWidth <= innerHeight
              ? controls.top >= wheel.bottom
              : panel.left >= wheel.right &&
                  controls.left >= wheel.right &&
                  panel.right <= innerWidth;
          }),
        )
        .toBe(true);
      await expect.poll(() => tray.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
      await tray.evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect(tray.locator('button').last()).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
      await page.screenshot({ path: info.outputPath(lang + width + '.png') });
    }
  }
});

test('wheel stays centered while chips wrap around the top right', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/new-degustation');
  const wheel = page.locator('svg[data-aroma-wheel]');
  const tray = page.locator('.tray');
  await expect(wheel).toBeVisible();
  const original = await wheel.boundingBox();
  const header = await page.locator('header').boundingBox();
  expect(original.y).toBeCloseTo((800 + header.height - original.height) / 2);
  expect(original.height).toBeCloseTo(Math.min(800 - header.height - 12, 1280 - 600));
  expect(original.x + original.width / 2).toBeCloseTo(640);
  expect(original.y + original.height / 2).toBeCloseTo(424);

  for (const name of ['Lemon', 'Cherry', 'Sweet', 'Fresh', 'Lime', 'Raspberry', 'Cranberries']) {
    await wheel
      .locator('[data-ring]')
      .and(page.getByLabel(name, { exact: true }))
      .first()
      .press('Enter');
  }

  const chips = tray.getByRole('button');
  await expect(chips).toHaveCount(7);
  const rows = await chips.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().top),
  );
  expect(new Set(rows).size).toBeGreaterThan(1);
  expect(new Set(rows).size).toBeLessThan(7);
  const panel = await tray.boundingBox();
  expect(panel.x).toBeGreaterThanOrEqual(original.x + original.width);
  expect(panel.y).toBeLessThan(200);
  const tracking = await page.getByText('Track infusions').boundingBox();
  expect(tracking.x + tracking.width).toBeLessThanOrEqual(original.x);
  await expect(page.locator('.picks input')).toHaveCount(0);
  await page.mouse.click(10, 400);
  await page.screenshot({ path: info.outputPath('centered.png') });
  expect(await wheel.boundingBox()).toEqual(original);
  await chips.first().click();
  await expect(chips).toHaveCount(6);
  expect(await wheel.boundingBox()).toEqual(original);
});

test('infusion controls stay left of the wheel without reducing full-height SVG', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/new-degustation');
  const wheel = page.locator('svg[data-aroma-wheel]');
  await expect(wheel.locator('[data-ring]')).toHaveCount(142);
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(wheel).toBeVisible();
  const original = await wheel.boundingBox();
  const header = await page.locator('header').boundingBox();
  expect(original.height).toBe(1080 - header.height - 12);
  expect(original.y).toBe(header.height + 6);
  await page.getByText('Відстежувати проливи').click();
  await expect(page.getByLabel('Номер проливу')).toBeVisible();
  await wheel.getByLabel('Лимон', { exact: true }).press('Enter');
  const chip = page.getByLabel('Прибрати Лимон · Пролив 1', { exact: true });
  await expect(chip).toBeInViewport();
  const toggle = await page.getByText('Відстежувати проливи').boundingBox();
  expect(toggle.x + toggle.width).toBeLessThanOrEqual(original.x);
  expect((await chip.boundingBox()).x).toBeGreaterThanOrEqual(original.x + original.width);
  expect(await wheel.boundingBox()).toEqual(original);
  await page.screenshot({ path: info.outputPath('full-height.png') });
});

test('wheel choices still respond without the paper tile', async ({ page }) => {
  await page.route('**/*paper-fibre*', (route) => route.abort());
  await page.goto('/new-degustation');
  const svg = page.locator('svg[data-aroma-wheel]');
  const lemon = svg.getByLabel('Lemon', { exact: true }).first();
  await expect(lemon).toBeVisible();
  await expectWheelPaper(svg);
  await lemon.press('Enter');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('slider').press('Escape');
  await lemon.press('Space');
  await expect(page.getByRole('slider')).toBeVisible();
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('slider').press('Escape');
  await page.getByRole('button', { name: 'Remove Lemon', exact: true }).click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
});
