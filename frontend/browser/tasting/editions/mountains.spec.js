const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { endpoint, pattern } = require('#browser/shared/api/protocol.js');
const { fixture, issue, readResponse, wheelDefault, write } = require('#browser/shared/fixture.js');
const { login } = require('#browser/shared/login.js');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', hasTouch: true });
const drawing = 'svg[data-artwork=cloudy-mountains]';
const trigger = (page) => page.locator('[data-trigger=gallery]');
const draft = (page) => page.evaluate(() => localStorage.getItem('tea.drafts'));

async function choose(page, key) {
  await trigger(page).press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[data-choose]')).toHaveCount(4);
  await dialog.locator('[data-choose=' + key + ']').press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
}

test('Cloudy Mountains preserves compatible observations and phone inspection across drawings', async ({
  page,
}) => {
  await enableStyles(page);
  await page.goto('/new-degustation');
  await page.getByLabel('Track infusions').click();
  const lemon = page.locator('[data-ring=outer][aria-label=Lemon]');
  const strengths = page.locator('.tray [data-intensity]');
  const infusion = page.getByLabel('Infusion number');
  await expect(infusion).toHaveValue('1');
  await lemon.press('4');
  await expect(strengths).toHaveText('4');
  await page.getByLabel('Next infusion').click();
  await expect(infusion).toHaveValue('2');
  await lemon.press('2');
  await expect(strengths).toHaveText(['4', '2']);

  for (const key of ['cloudy-mountains', 'shino', 'cloudy-mountains']) {
    await choose(page, key);
    await expect(page.locator('svg[data-artwork=' + key + ']')).toBeVisible();
    await expect(strengths).toHaveText(['4', '2']);
    await expect(page.locator('[data-missing]')).toHaveCount(0);
    await expect(infusion).toHaveValue('2');
  }

  const svg = page.locator(drawing);
  await expect(svg.locator('image')).toHaveCount(1);
  await expect(svg.locator('[data-ring=outer]')).toHaveCount(128);
  const saved = await draft(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(svg.locator('[data-tier=group]')).toHaveCount(32);
  await expect(svg.locator('[data-ring]')).toHaveCount(0);
  const citrus = svg.locator('[data-tier=group][aria-label=Citrus]');
  await citrus.tap();
  const choice = page
    .locator('[data-family-browser]')
    .getByRole('button', { name: 'Lemon', exact: true });
  await expect(choice).toHaveAttribute('aria-pressed', 'true');
  await choice.press('Escape');
  await expect(citrus).toBeFocused();
  expect(await draft(page)).toBe(saved);
  await page.reload();
  await expect(page.locator(drawing)).toBeVisible();
  // Phone shows only the active infusion. The desktop tray includes both.
  await expect(strengths).toHaveText('2');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(strengths).toHaveText(['4', '2']);
  await choose(page, 'room');
  const taste = page.locator('[data-ring=taste]').first();
  await taste.press('Enter');
  await expect(taste).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /Remove Sweet · Infusion 2/ })).toBeVisible();
  await expect(trigger(page)).toBeEnabled();
  await expect(trigger(page)).toHaveAttribute('aria-busy', 'false');
  await choose(page, 'cloudy-mountains');
  await expect(page.locator('[data-missing]')).toBeVisible();
  await expect(strengths).toHaveText(['4', '2']);
  await page.locator('[data-undo]').click();
  await expect(trigger(page)).toHaveAccessibleName(/Tea Room/);
});

async function review(page) {
  const before = await draft(page);
  const svg = page.locator(drawing);
  await expect(svg).toBeVisible();
  await expect(trigger(page)).toHaveCount(0);
  await expect(page.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
  await page.getByRole('button', { name: /^Infusion 3\b/ }).click();
  const citrus = svg.locator('[data-tier=group][aria-label=Citrus]');

  if (await svg.locator('[data-tier=note]').count()) {
    await expect(citrus).toHaveAttribute('role', 'img');
    await citrus.tap();
    await expect(page.locator('[data-family-browser]')).toHaveCount(0);
  } else {
    await citrus.press('Enter');
    await expect(page.locator('[data-family-browser] [data-picked=true]')).toContainText('Lemon');
  }

  await expect(page.getByRole('slider')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('tab', { name: 'Taste profile', exact: true }).click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '3');
  await page.getByRole('table').getByRole('button', { name: 'Infusion 3', exact: true }).click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '2');
  await page
    .getByRole('button', { name: 'All', exact: true })
    .and(page.locator('[aria-pressed]'))
    .click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '3');
  await page.getByRole('tab', { name: 'Taste evolution 3D', exact: true }).click();
  const tower = page.locator('[data-ready="3d"]');
  await expect(tower).toHaveAttribute('data-points', '3');
  await expect(tower).toHaveAttribute('data-angle', '-0.81');
  const canvas = tower.locator('canvas[role=img]');
  await canvas.press('ArrowRight');
  await expect(tower).not.toHaveAttribute('data-angle', '-0.81');
  await canvas.press('Home');
  await expect(tower).toHaveAttribute('data-angle', '-0.81');
  await expect(trigger(page)).toHaveCount(0);
  expect(await draft(page)).toBe(before);
}

test('Cloudy Mountains owner and anonymous review stay pinned and a revoked link stops working', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  test.setTimeout(60_000);
  await enableStyles(page);
  const { get, id, path } = await fixture(page, 'github', true, 'cloudy-mountains');
  const resource = 'tastings/' + id + '/';
  const original = await get(resource);
  expect(original.wheel.revision).toBe(4);
  const share = await issue(page, resource);
  await page.goto(path);
  await review(page);
  const visitor = await newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const calls = [];
  visitor.on('request', (req) => {
    const route = new URL(req.url()).pathname;

    if (route.startsWith('/api/')) calls.push(route.startsWith(endpoint('public/tastings/')));
  });
  await visitor.goto(share.path);
  await review(visitor);
  expect(await get(resource)).toEqual(original);
  await write(page, resource + 'sharing/', { enabled: false }, 'PATCH');
  const response = visitor.waitForResponse(pattern('public/tastings/*/'));
  await visitor.reload();
  expect((await response).status()).toBe(404);
  await expect(visitor.locator(drawing)).toHaveCount(0);
  expect(calls.length).toBeGreaterThanOrEqual(2);
  expect(calls.every(Boolean)).toBe(true);
  const other = await newPage();
  await other.goto('/');
  await login(other, 'google');
  expect((await readResponse(other, resource)).status()).toBe(404);
});

test('a renamed mountain wheel with three available choices keeps both cloud views', async ({
  page,
}) => {
  await enableStyles(page);
  const wheel = await wheelDefault(page, 'cloudy-mountains');
  const name = 'Mountain rain';
  const edition = { ...wheel.edition, key: 'mountain-rain', name };
  wheel.edition = edition;
  wheel.alternatives = wheel.alternatives
    .filter((option) => option.key !== 'room')
    .map((option) => (option.id === wheel.id ? { ...option, ...edition } : option));
  await page.goto('/new-degustation');
  await expect(trigger(page)).toHaveAccessibleName(/Mountain rain/);
  await trigger(page).click();
  await expect(page.getByRole('dialog').locator('[data-choose]')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Lemon', exact: true }).press('4');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
  const saved = await draft(page);

  for (const [label, view] of [
    ['Taste profile', '2d'],
    ['Taste evolution 3D', '3d'],
  ]) {
    await page.getByRole('tab', { name: label, exact: true }).click();
    const stage = page.locator('[data-ready="' + view + '"]');
    await expect(stage.locator(drawing)).toBeVisible();
    await expect(stage).toHaveAttribute('data-points', '1');
  }

  expect(await draft(page)).toBe(saved);
});
