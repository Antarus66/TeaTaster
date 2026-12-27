const { pattern } = require('#browser/shared/api/protocol.js');
const { respond, reject } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { sampleWheel } = require('#browser/shared/contracts.js');

const paper = 'rgb(245, 241, 230)';
const panel = 'rgb(251, 248, 241)';

test('the language switch uses the document theme before and after hydration', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /hydrat/i.test(message.text())) errors.push(message.text());
  });

  const response = await page.goto('/');
  const selector = 'button[aria-label="Switch language"]';
  await expect(page.getByRole('button', { name: 'Start a degustation' })).toBeEnabled();
  await page.locator(selector).click();
  await expect(page.getByRole('menu')).toBeVisible();

  const classes = await page.evaluate(
    ({ selector, html }) => {
      const server = new DOMParser().parseFromString(html, 'text/html');
      const readClasses = (doc) => {
        const button = doc.querySelector(selector);
        return [button.getAttribute('class'), button.querySelector('svg').getAttribute('class')];
      };

      return { server: readClasses(server), client: readClasses(document) };
    },
    { selector, html: await response.text() },
  );

  expect(classes.server).toEqual([
    expect.stringMatching(/\btea-/),
    expect.stringMatching(/\btea-/),
  ]);
  expect(classes.client).toEqual(classes.server);
  expect(errors).toEqual([]);
});

test('the public entry loads design tokens without a session', async ({ page }) => {
  const requests = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/')) requests.push(req.url());
  });
  await page.route(pattern('**'), (r) => reject(r, 404));
  await page.goto('/share/token-test');
  await expect(page.getByLabel('Switch language')).toBeVisible();
  await expect(page.locator('.brand')).toHaveCSS('font-family', /^"Shippori Mincho",/);
  await expect(page.locator('body')).toHaveCSS('background-color', paper);
  expect(requests.every((url) => url.includes('/public/tastings/'))).toBe(true);
});

test('theme survives portals, keyboard focus and client navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.route(pattern('**'), (route) =>
    respond(
      route,
      route.request().url().endsWith('/session/') ? { user: null, csrf: 'fixture' } : sampleWheel,
    ),
  );
  await page.goto('/');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveCSS('font-family', /^Lora,/);
  await expect(page.locator('header .brand')).toHaveCSS('font-weight', '700');
  await expect(page.locator('header .brand')).toHaveCSS('font-family', /^"Shippori Mincho",/);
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
  await expect(menu.locator(':focus')).toHaveCSS('outline-color', 'rgb(63, 107, 87)');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCSS('background-color', panel);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('dialog').locator(':focus')).toHaveCSS('outline-width', '2px');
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
