const { test, expect } = require('@playwright/test');
const paper = 'rgb(245, 241, 230)';
const panel = 'rgb(251, 248, 241)';
test('the public entry loads design tokens without a session', async ({
  page,
}) => {
  const requests = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/')) requests.push(req.url());
  });
  await page.route('**/api/v1/**', (r) => r.fulfill({ status: 404, json: {} }));
  await page.goto('/share/token-test');
  await expect(page.getByLabel('Switch language')).toBeVisible();
  await expect(page.locator('.brand')).toHaveCSS(
    'font-family',
    /^"Shippori Mincho",/,
  );
  await expect(page.locator('body')).toHaveCSS('background-color', paper);
  expect(requests.every((url) => url.includes('/public/tastings/'))).toBe(true);
});
test('theme survives portals, keyboard focus and client navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.route('**/api/v1/**', (route) =>
    route.fulfill({
      json: route.request().url().endsWith('/session/')
        ? { user: null, csrf: 'fixture' }
        : {
            id: 1,
            revision: 2,
            root: {
              children: [{ kind: 'leaf', id: 'a', en: 'Lemon', ua: 'Лимон' }],
            },
          },
    }),
  );
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveCSS('font-family', /^Lora,/);
  await expect(page.locator('header .brand')).toHaveCSS('font-weight', '700');
  await expect(page.locator('header .brand')).toHaveCSS(
    'font-family',
    /^"Shippori Mincho",/,
  );
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      Array.from(document.fonts)
        .filter((face) => face.status === 'loaded')
        .map((face) => face.family.replaceAll('"', '')),
    ),
  ).toEqual(expect.arrayContaining(['Lora', 'Shippori Mincho']));
  await expect(title).toHaveCSS('font-size', '48px');
  const language = page.getByLabel('Switch language');
  await language.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu');
  await expect(menu.locator('..')).toHaveCSS('background-color', panel);
  await page.keyboard.press('ArrowDown');
  await expect(menu.locator(':focus')).toHaveCSS(
    'outline-color',
    'rgb(63, 107, 87)',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCSS('background-color', panel);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('dialog').locator(':focus')).toHaveCSS(
    'outline-width',
    '2px',
  );
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(title).toHaveCSS('font-size', '34px');
  const dimensions = await page.evaluate(() =>
    ['page', 'phone-page'].map((key) =>
      getComputedStyle(document.documentElement)
        .getPropertyValue('--tt-type-' + key)
        .trim(),
    ),
  );
  expect(dimensions).toEqual(['28px', '24px']);
  await page.evaluate(() => {
    window.tokenTest = true;
  });
  await page.getByRole('button', { name: 'Start a degustation' }).click();
  await page.waitForURL('**/new-degustation');
  expect(await page.evaluate(() => window.tokenTest)).toBe(true);
  await expect(page.locator('body')).toHaveCSS('background-color', paper);
  expect(errors).toEqual([]);
});
