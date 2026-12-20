const { test, expect } = require('@playwright/test');
test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/session/', (route) =>
    route.fulfill({ json: { user: null, csrf: 'test' } }),
  );
});
test('guest starts', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Start a degustation').click();
  await expect(page.locator('svg[aria-label="Aroma wheel"]')).toHaveCount(1);
  await expect(page.getByText('Sign in')).toBeVisible();
});
test('profile menu', async ({ page }) => {
  await page.route('**/api/v1/session/', (route) =>
    route.fulfill({ json: { user: { name: 'Pat', email: 'pat@example.org' } } }),
  );
  await page.goto('/');
  await page.getByLabel('Profile menu').click();
  await expect(page.getByText('Pat', { exact: true })).toBeVisible();
  await expect(page.getByText('Sign out')).toBeVisible();
});
test('zoom, pick, translate and remove', async ({ page }) => {
  await page.goto('/new-degustation');
  await page.reload();
  const svg = page.locator('svg[aria-label="Aroma wheel"]');
  await expect(svg).toHaveCount(1);
  await svg.getByLabel('Berries', { exact: true }).press('Enter');
  await svg.getByLabel('Raspberry', { exact: true }).press('Enter');
  await expect(page.locator('button').filter({ hasText: 'Raspberry' })).toBeVisible();
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'UA' }).click();
  await expect(svg.getByText('Малина', { exact: true }).first()).toBeAttached();
  const chip = page.locator('button').filter({ hasText: 'Малина' });
  await chip.click();
  await expect(chip).toHaveCount(0);
});
test('one chart through resizes', async ({ page }) => {
  await page.goto('/new-degustation');
  for (const [width, height] of [
    [1280, 800],
    [360, 740],
    [740, 360],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const svg = page.locator('svg[aria-label="Aroma wheel"]');
    await expect(svg).toHaveCount(1);
    await expect
      .poll(() => svg.evaluate((el) => el.getBoundingClientRect().width))
      .toBeLessThanOrEqual(Math.min(width, height));
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
      .toBe(height);
  }
});
test('failed identity lookup is not a guest', async ({ page }) => {
  await page.route('**/api/v1/session/', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByText('Retry session')).toBeVisible();
  await expect(page.getByText('Sign in')).toHaveCount(0);
});
test('nested category and stable identity', async ({ page }) => {
  const getWheel = async () => (await page.request.get('/api/v1/wheels/current/')).json();
  const before = await getWheel();
  await page.goto('/new-degustation');
  await page.reload();
  expect(await getWheel()).toEqual(before);
  for (const caption of ['Fruits', 'Sour', 'Lemon'])
    await page
      .locator('svg [data-category],svg [data-ring=outer]')
      .filter({ hasText: new RegExp('^' + caption + '$') })
      .press('Enter');
  await expect(page.locator('button').filter({ hasText: 'Lemon' })).toBeVisible();
});
test('pointer, keyboard, duplicate, fixed emphasis and chip removal', async ({ page }) => {
  await page.goto('/new-degustation');
  const nodes = page.locator('svg [data-ring]');
  const lemon = nodes.filter({ hasText: 'Lemon' });
  const transform = await lemon.getAttribute('transform');
  await lemon.locator('path').first().click();
  for (const name of ['Sweet', 'Fresh', 'Lemon'])
    await nodes.filter({ hasText: new RegExp('^' + name + '$') }).press('Space');
  await expect(page.locator('svg [aria-pressed=true]')).toHaveCount(2);
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await lemon.press('Enter');
  await expect(page.locator('svg [aria-pressed=true]')).toHaveCount(3);
  await expect(lemon).toHaveAttribute('transform', transform);
  await expect(lemon.locator('text')).toHaveAttribute('font-weight', '800');
  await page.locator('button').filter({ hasText: 'Lemon' }).click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await expect(lemon.locator('text')).toHaveAttribute('font-weight', '500');
});
