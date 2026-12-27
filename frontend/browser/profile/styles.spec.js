const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { fixture } = require('#browser/shared/fixture.js');
const { respond } = require('#browser/shared/api/mocks.js');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const trigger = (page) => page.locator('[data-trigger=gallery]');
const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const snapshot = (page) => page.evaluate(() => localStorage.getItem('tea.drafts'));
const lemon = (page) => page.locator('[data-ring=outer][aria-label=Lemon]');

async function choose(page, key) {
  await trigger(page).click();
  const gallery = page.getByRole('dialog');
  await gallery.locator('[data-style=' + key + ']').click();
  await expect(gallery).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
}

async function example(page) {
  await trigger(page).press('Enter');
  const gallery = page.getByRole('dialog');
  await gallery.locator('[data-style=brush]').press('Enter');
  await expect(gallery.locator('[data-print=brush]')).toBeVisible();
  await expect(gallery.locator('canvas,input,[data-artwork]')).toHaveCount(0);
  const still = gallery.getByRole('img');
  await still.evaluate((image) => image.decode());
  await expect(still).toHaveAttribute('src', /spring-mist-v1\/en\/tower\/brush.webp$/);
  await expect(gallery.locator('..')).toHaveCSS('opacity', '1');
  const image = await still.screenshot({ animations: 'disabled' });
  await page.keyboard.press('Escape');
  await expect(trigger(page)).toBeFocused();
  return image;
}

test('the free gallery keeps the draft intact across editing, measured views and locked previews', async ({
  page,
}) => {
  await enableStyles(page);
  await page.goto('/new-degustation');
  await expect(trigger(page)).toHaveAccessibleName(/Classic/);
  await lemon(page).press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  const before = await snapshot(page);
  const calls = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/')) calls.push(req.method());
  });
  const sample = await example(page);
  await choose(page, 'lotus');
  await expect(page.locator('[data-artwork=lotus] [data-ring]')).toHaveCount(142);
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
  await choose(page, 'classic');
  await tab(page, 'Taste evolution 3D').click();
  const stage = page.locator('[data-ready="3d"]');
  await stage.locator('canvas').press('ArrowRight');
  await stage.locator('canvas').press('=');
  await choose(page, 'lotus');
  await expect(stage).toHaveAttribute('data-zoom', '1.18');
  await expect(stage).toHaveAttribute('data-angle', '-0.45');
  await expect(stage).toHaveAttribute('data-points', '1');
  await tab(page, 'Full wheel').click();
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
  expect(await snapshot(page)).toBe(before);
  await lemon(page).press('5');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('5');
  await page.locator('[data-ring=taste]').first().press('Enter');
  expect((await example(page)).equals(sample)).toBe(true);
  expect(calls).toEqual([]);
  await page.getByRole('button', { name: /^Remove Lemon · Intensity 5/ }).click();
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(trigger(page)).toHaveAccessibleName(/Classic/);
});

test('one grant supports each private style and revocation immediately drops the active drawing', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  const { get, path, id } = await fixture(page, 'github', true);
  const original = await get('tastings/' + id + '/');
  const session = await get('session/');
  let granted = true;
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session,
      feature_flags: { ...session.feature_flags, tasting_styles: true },
      user: { ...session.user, premium_styles: granted },
    }),
  );
  await page.goto(path);
  await choose(page, 'brush');
  await expect(page.getByRole('img', { name: 'Lemon, selected', exact: true })).toBeVisible();
  await expect(page.locator('[data-artwork=ink]')).toBeVisible();
  await tab(page, 'Taste evolution 3D').click();
  const stage = page.locator('[data-ready="3d"]');
  await expect(stage).toHaveAttribute('data-points', '3');
  const brush = await stage.screenshot();
  await choose(page, 'ripple');
  expect((await stage.screenshot()).equals(brush)).toBe(false);
  await choose(page, 'folds');
  await expect(stage.locator('svg')).toHaveAttribute('data-artwork', 'mountain');
  granted = false;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger(page)).toHaveAccessibleName(/Classic/);
  await expect(stage).toHaveAttribute('data-points', '3');
  await example(page);
  await tab(page, 'Full wheel').click();
  await expect(page.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
  expect(await get('tastings/' + id + '/')).toEqual(original);
});

test('failed artwork restores Classic with the original measurements', async ({ page }) => {
  await enableStyles(page);
  await page.goto('/new-degustation');
  await lemon(page).press('4');
  await choose(page, 'lotus');
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.createLinearGradient;
    CanvasRenderingContext2D.prototype.createLinearGradient = function () {
      CanvasRenderingContext2D.prototype.createLinearGradient = original;
      throw Error('Missing pigment');
    };
  });
  await tab(page, 'Taste profile').click();
  await expect(trigger(page)).toHaveAccessibleName(/Classic/);
  await expect(page.getByText(/Classic has been restored/)).toBeVisible();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
  await choose(page, 'lotus');
  await expect(page.getByText(/Classic has been restored/)).toHaveCount(0);
});

test.describe('phone gallery', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('touch selects a Lotus aroma and the tray removes it', async ({ page }) => {
    await enableStyles(page);
    await page.goto('/new-degustation');
    await trigger(page).tap();
    await page.locator('[data-style=lotus]').tap();
    await expect(trigger(page)).toHaveAccessibleName(/Lotus/);
    await lemon(page).tap();
    await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Remove Lemon', exact: true }).tap();
    await expect(lemon(page)).toHaveAttribute('aria-pressed', 'false');
  });
});
