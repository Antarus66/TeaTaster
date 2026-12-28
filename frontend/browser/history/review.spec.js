const { pattern } = require('#browser/shared/api/protocol.js');
const { respond } = require('#browser/shared/api/mocks.js');
const { expectWheelPaper } = require('#browser/shared/wheelPaper.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture } = require('#browser/shared/fixture.js');

test.skip(!process.env.MOCK_OAUTH);

test('historical wheel ignores drift, filters without mutation and survives resize', async ({
  page,
}) => {
  const { path, get, id, wheel } = await fixture(page, 'github', true, 'room');
  const saved = () => get('tastings/' + id + '/');
  const before = await saved();
  await page.goto('/new-degustation');
  await page.getByLabel('Raspberry').press('Enter');
  const local = () => page.evaluate(() => localStorage['tea.drafts']);
  await expect
    .poll(
      async () =>
        Object.keys(Object.values(JSON.parse(await local()).slots).flat()[0].picks).length,
    )
    .toBe(1);
  const draft = await local();
  const edited = structuredClone(wheel);
  edited.id++;
  edited.root.children[0].en = 'Changed';
  edited.root.children.pop();
  await page.route(pattern('wheels/current/'), (r) => respond(r, edited));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  const svg = page.locator('svg[data-aroma-wheel]');
  const levels = page.locator('.tray [data-intensity]');
  await expect(levels).toHaveText(['4', '2']);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(svg.locator('[data-ring]')).toHaveCount(142);
  await expect(svg.locator('[data-selected=true]')).toHaveCount(2);
  expect(await svg.boundingBox()).toMatchObject({ width: 840, height: 840 });
  await levels.first().click();
  await expectWheelPaper(svg);
  await expect(svg.locator('[data-selected=true]')).toHaveText('Lemon');
  await svg.getByLabel('Fresh fruit', { exact: true }).dispatchEvent('click');
  await svg.locator('[data-selected=true]').dispatchEvent('click');
  await expect(page.getByText(/80 °C/)).toHaveCount(1);
  await expect(page.getByText(/No measurements|No readings/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'All infusions', exact: true })).toBeVisible();
  const family = svg.locator('[data-category] textPath').first();
  await expect(family).toHaveText('Berries');
  const view = svg.locator('g[transform^="scale"]');

  for (const [width, height] of [
    [320, 568],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(async () => (await svg.boundingBox()).width).toBeLessThan(width);
    await expect(view).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }

  const toggle = page.getByRole('button', { name: /^(Details|Selections)/ });
  await toggle.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(page.getByText('Private notes about plum')).toBeVisible();
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(family).toHaveText('Ягоди');
  await expect(svg.locator('[data-selected=true]')).toHaveText('Лимон');
  await page.locator('.workspace .switch').press('Enter');
  await page.getByRole('button', { name: 'Пролив 3' }).click();
  await expect(levels).toHaveText(['4', '2']);
  await expect(svg.locator('[data-selected=true]')).toHaveCount(2);
  expect(await local()).toBe(draft);
  expect(await saved()).toEqual(before);
});

test('owner can correct a filtered result without changing any infusion assignment', async ({
  page,
}) => {
  const { path, get, id } = await fixture(page);
  const saved = () => get('tastings/' + id + '/');
  const before = await saved();
  await page.goto(path);
  const filter = page.getByRole('button', { name: 'Infusion 1' });
  await filter.click();
  await page.getByRole('button', { name: 'Edit metadata' }).click();
  const legend = page.locator('form legend').first();
  await expect(legend).toHaveCSS('font-family', /^Lora,/);
  await expect(legend).toHaveCSS('font-weight', '500');
  await page.getByRole('combobox', { name: 'Rating' }).selectOption('5');
  await page.getByText('Apply corrections').click();
  await expect(page.getByRole('button', { name: 'Edit metadata' })).toBeVisible();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  expect(await saved()).toMatchObject({ rating: 5, groups: before.groups });
});

test('owner can inspect a saved tasting on paper through phone and tablet rotation', async ({
  page,
}) => {
  const { path } = await fixture(page);

  for (const route of ['/', '/collection', '/trash', '/new-degustation', path]) {
    await page.goto(route);
    await expect(
      page.locator('body:not(:has(#__next > [data-paper])), #__next > [data-paper]'),
    ).not.toHaveCSS('background-image', 'none');
  }

  await page.getByRole('button', { name: /^Infusion 3/ }).press('Space');

  for (const [width, height] of [
    [768, 1024],
    [1024, 768],
    [740, 360],
    [320, 568],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const toggle = page.locator('.workspace .switch');
    await expect(toggle).toBeVisible();
    await expect(page.locator('.picks [aria-pressed=true]')).toContainText('Infusion 3');
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Taste again' })).toBeVisible();
    const edit = page.getByRole('button', { name: 'Edit metadata' });
    await edit.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(edit).toBeFocused();
    await toggle.click();
    await expect(page.locator('.picks [aria-pressed=true]')).toContainText('Infusion 3');
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.scrollHeight,
      ]),
    ).toEqual([width, height]);
  }
});

test('admin login and missing pages load the same paper tile as the application', async ({
  page,
}) => {
  for (const route of ['/admin/login/', '/missing-page-for-paper-check', '/']) {
    await page.goto(route);
    await expect
      .poll(() =>
        page.evaluate(async () => {
          const tile = new Image();
          const background = getComputedStyle(document.body).backgroundImage;

          if (!background.includes('paper-fibre')) return null;

          tile.src = background.slice(5, -2);
          await tile.decode();

          return [tile.naturalWidth, tile.naturalHeight];
        }),
      )
      .toEqual([512, 512]);
  }
});
