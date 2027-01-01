import { expect, test } from '@playwright/test';
import { serveCatalog } from '#storybook/static.mjs';

test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } });
test.beforeEach(serveCatalog);

const url = 'http://catalog.local/iframe.html?viewMode=story&id=';
const story = 'tea-views-turning-quarter--a-';

test('Shino links all three turning quarters with the selected language', async ({ page }) => {
  for (const [width, height, locale] of [
    [390, 844, 'ua'],
    [1440, 900, 'en'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url + 'pages-wheel-catalog--reading-pane&globals=locale:' + locale);
    await page.getByRole('searchbox').fill('Turning quarter ·');
    await expect(page.locator('li[data-name]')).toHaveCount(1);
    await page.locator('[data-name=Shino] button').click();

    for (const version of [1, 2, 3]) {
      const id = story + version;
      await expect(page.locator('a[data-target="' + id + '"]')).toHaveAttribute(
        'href',
        './?path=/story/' + id + '&globals=locale:' + locale,
      );
    }
  }
});

test('each wheel turns without changing the infusion and can reverse direction', async ({
  page,
}) => {
  for (const version of [1, 2, 3]) {
    await page.goto(url + story + version + '&globals=locale:ua');
    const chart = page.locator('svg[role=group]');
    const title = page.locator('main h2');
    const original = await title.innerText();
    await page.evaluate(() => document.fonts.ready);
    const { x, y, width, height } = await chart.boundingBox();
    const drag = async (start, end) => {
      await page.mouse.move(x + width * 0.62, y + height * start);
      await page.mouse.down();
      await page.mouse.move(x + width * 0.62, y + height * end, { steps: 10 });
      await page.mouse.up();
    };
    await drag(0.77, 0.27);
    await expect(title).not.toHaveText(original);
    await drag(0.27, 0.77);
    await expect(title).toHaveText(original);
    await expect(page.locator('footer button')).toHaveCount(2);
    await expect(page.locator('header input')).toBeVisible();
    await expect(page.locator('header input')).toHaveValue('2');
  }
});

test('corner buttons and rim slices reach the same 128 aromas', async ({ page }) => {
  const ids = new Set();

  for (const version of [1, 2]) {
    await page.goto(url + story + version);
    const next = page.getByRole('button', { name: 'Next group' });
    const choices = page.locator('[data-strength-id],[data-tier=note]');
    const seen = new Set();

    for (let group = 0; group < 32; group++) {
      await expect(choices).toHaveCount(version * 4);
      const notes = await choices.evaluateAll((items) =>
        items.map(({ dataset }) => dataset.strengthId ?? dataset.id),
      );

      for (const note of notes) seen.add(note);

      await next.press('ArrowRight');
    }

    expect(seen.size).toBe(128);

    if (version === 1) {
      for (const id of seen) ids.add(id);
    } else {
      expect(seen).toEqual(ids);
    }

    await page.getByRole('button', { name: 'Bergamot', exact: true }).tap();
    await expect(page.locator('footer button')).toHaveCount(3);
  }
});

test('nested wheels preserve selections and intensity through Back and a new infusion', async ({
  page,
}) => {
  await page.goto(url + story + '3');
  const chart = page.locator('svg[role=group]');
  const back = page.getByRole('button', { name: /^Back/ });
  const picks = page.locator('footer button');
  await chart.getByRole('button', { name: 'Bright fruit' }).tap();
  await expect(chart.locator('[data-tier=group]')).toHaveCount(2);
  await chart.getByRole('button', { name: 'Citrus' }).tap();
  await expect(chart.locator('[data-tier=note]')).toHaveCount(4);
  await expect(picks).toHaveCount(2);
  const choice = chart.locator('[data-id=bergamot]');
  await choice.tap();
  await choice.press('4');
  await expect(picks).toHaveCount(3);
  await back.tap();
  await back.tap();
  await chart.getByRole('button', { name: 'Bright fruit' }).press('Enter');
  await chart.getByRole('button', { name: 'Citrus' }).press('Space');
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  await page.locator('header button').last().tap();
  await expect(picks).toHaveCount(0);
  await expect(choice).toHaveAttribute('aria-pressed', 'false');
  await page.locator('header button').first().tap();
  await expect(page.locator('footer [data-intensity="4"]')).toHaveCount(1);
});
