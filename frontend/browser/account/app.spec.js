const { pattern } = require('#browser/shared/api/protocol.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');
const { read, roomDefault } = require('#browser/shared/fixture.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session } = require('#browser/shared/contracts.js');

const wheelAdmin = '/admin/tea/wheel/availability/';
const wheelAdminLink = `a[href="${wheelAdmin}"]`;

test.beforeEach(async ({ page }) => {
  await page.route(pattern('session/'), (route) => respond(route, { user: null, csrf: 'test' }));
});

test('guest starts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Start tasting', exact: true }).click();
  await page.waitForURL(/new-degustation/);
  await expect(page.locator('svg[data-aroma-wheel]')).toHaveCount(1);
  await expect(page.getByText('Sign in', { exact: true })).toBeVisible();
  await expect(page.locator(wheelAdminLink)).toHaveCount(0);
});

test('a guest opens Settings from the drawer without starting a tasting', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
  const menu = page.getByRole('button', { name: 'Open menu' });
  await menu.press('Enter');
  const drawer = page.getByRole('navigation', { name: 'Open menu' });
  await expect(drawer.locator(':scope > a, :scope > button')).toHaveText([
    'Home',
    'Start a degustation',
    'Settings',
  ]);
  await expect(drawer.locator('a[href="/account"], a[href="/collection"]')).toHaveCount(0);
  const settings = drawer.getByRole('link', { name: 'Settings' });
  await expect(settings).toHaveAttribute('href', '/settings');
  await settings.press('Enter');
  await expect(page).toHaveURL('/settings');
  await expect(drawer).toHaveCount(0);
  await expect(page.locator('main')).toContainText('Local drafts');
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeFocused();
  await menu.click();
  await expect(settings).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});

test('profile menu', async ({ page }) => {
  await currentTerms(page);
  await page.route(pattern('session/'), (route) =>
    respond(route, session('Pat', { email: 'pat@example.org' })),
  );
  await page.goto('/');
  const profile = page.locator('header').getByLabel('Profile menu');
  await profile.press('Enter');
  const menu = page.getByRole('menu', { name: 'Profile menu' });
  await expect(menu.getByText('Pat', { exact: true })).toBeVisible();
  await expect(menu.getByText('pat@example.org')).toBeVisible();
  await expect(page.locator(wheelAdminLink)).toHaveCount(0);
  const actions = menu.getByRole('menuitem');
  await expect(actions).toHaveText(['Account', 'Settings', 'Sign out']);
  await expect(actions.first()).toHaveAttribute('href', '/account');
  await expect(actions.nth(1)).toHaveAttribute('href', '/settings');
  await expect(menu).toBeFocused();

  for (const action of await actions.all()) {
    await page.keyboard.press('ArrowDown');
    await expect(action).toBeFocused();
  }

  await expect(profile).not.toHaveCSS('box-shadow', 'none');
  await page.keyboard.press('Escape');
  await expect(profile).toBeFocused();
  await expect(profile).toHaveAttribute('aria-expanded', 'false');
  await profile.click();
  await actions.nth(1).click();
  await expect(page).toHaveURL('/settings');
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeFocused();
  await profile.click();
  await expect(menu.locator('[aria-current="page"]')).toHaveText('Settings');
  await actions.first().press('Enter');
  await expect(page).toHaveURL('/account');
  await expect(page.getByRole('heading', { name: 'Account', exact: true })).toBeFocused();
});

test('profile links administrators to wheel management and follows session changes', async ({
  page,
}) => {
  await currentTerms(page);
  let role = 'admin';
  await page.route(pattern('session/'), (route) => respond(route, session('Pat', { role })));
  await page.goto('/new-degustation');
  const profile = page.getByRole('button', { name: 'Profile menu' });
  const link = page.getByRole('menuitem', { name: 'Administration' });
  await profile.press('Enter');
  await expect(link).toHaveAttribute('href', wheelAdmin);
  await expect(link).toBeFocused();
  await expect(page.getByRole('menuitem')).toHaveText([
    'Administration',
    'Memberships',
    'Account',
    'Settings',
    'Sign out',
  ]);
  await expect(page.getByRole('menu').locator('[role="presentation"]')).toHaveText('Pat');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Memberships' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(profile).toBeFocused();

  for (const next of ['member', 'admin']) {
    role = next;
    const refreshed = page.waitForResponse(pattern('session/'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await refreshed;
    await profile.click();
    await expect(page.getByRole('menuitem', { name: 'Sign out' })).toBeVisible();

    if (role === 'member') {
      await expect(page.locator(wheelAdminLink)).toHaveCount(0);
      await page.keyboard.press('Escape');
    }
  }

  // The fixture only changes the client session. Django must still require login.
  await link.press('Enter');
  await expect(page).toHaveURL(/\/admin\/login\//);
  expect(new URL(page.url()).searchParams.get('next')).toBe(wheelAdmin);
});

test('fixed wheel, pick, translate and remove', async ({ page }) => {
  await page.goto('/new-degustation');
  await page.reload();
  const svg = page.locator('svg[data-aroma-wheel]');
  await expect(svg).toHaveCount(1);
  await svg.getByLabel('Bright fruit', { exact: true }).dispatchEvent('click');
  await svg.getByLabel('Raspberry', { exact: true }).press('Enter');
  await expect(page.getByLabel('Remove Raspberry')).toBeVisible();
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(svg.getByText('Малина', { exact: true }).first()).toBeAttached();
  const chip = page.getByLabel('Прибрати Малина');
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
    const svg = page.locator('svg[data-aroma-wheel]');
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
  await page.route(pattern('session/'), (route) => route.abort());
  await page.goto('/');
  await expect(page.getByText('Retry session')).toBeVisible();
  await expect(page.getByText('Sign in', { exact: true })).toHaveCount(0);
});

test('nested category and stable identity', async ({ page }) => {
  const room = await roomDefault(page);
  const getWheel = () => read(page, 'wheels/' + room.id + '/');
  const before = await getWheel();
  await page.goto('/new-degustation');
  await page.reload();
  expect(await getWheel()).toEqual(before);

  for (const caption of ['Fruits', 'Sour']) {
    const category = page
      .locator('svg [data-category]')
      .filter({ hasText: new RegExp('^' + caption + '$') });
    await expect(category).not.toHaveAttribute('tabindex', '0');
    await category.dispatchEvent('click');
    await expect(page.locator('[data-selected=true]')).toHaveCount(0);
  }

  await page.locator('svg [data-ring=outer]').filter({ hasText: 'Lemon' }).press('Enter');
  await expect(page.getByLabel('Remove Lemon')).toBeVisible();
});

test('pointer, keyboard, duplicate, fixed emphasis and chip removal', async ({ page }) => {
  await roomDefault(page);
  await page.goto('/new-degustation');
  const nodes = page.locator('svg [data-ring]');
  const lemon = nodes.filter({ hasText: 'Lemon' });
  const transform = await lemon.getAttribute('transform');
  await lemon.locator('path').first().click();

  for (const name of ['Sweet', 'Fresh', 'Lemon']) {
    await nodes.filter({ hasText: new RegExp('^' + name + '$') }).press('Space');
  }

  await expect(page.locator('svg [aria-pressed=true]')).toHaveCount(3);
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('slider')).toBeVisible();
  await page.getByRole('slider').press('Escape');
  await expect(lemon).toHaveAttribute('transform', transform);
  await expect(lemon.locator('text')).toHaveAttribute('font-weight', '700');
  await page.getByLabel('Remove Lemon').click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await expect(lemon.locator('text')).toHaveAttribute('font-weight', '450');
});

test('hover previews picks and selection stays stronger across rings after a family tap', async ({
  page,
}, info) => {
  await roomDefault(page);
  await page.goto('/new-degustation');
  const svg = page.locator('svg[data-aroma-wheel]');

  for (const name of ['Sweet', 'Fresh', 'Lemon']) {
    const choice = svg.locator('[data-ring]').filter({ hasText: new RegExp('^' + name + '$') });
    const label = choice.locator('text');

    if (name === 'Sweet') {
      const arc = label.locator('textPath');
      await expect(arc).toHaveText(name);
      expect(await arc.evaluate((t) => t.getRotationOfChar(0) < t.getRotationOfChar(4))).toBe(true);
      await choice.press('Enter');
      await expect(choice).toHaveAttribute('aria-pressed', 'true');
      await expect(label).toHaveCSS('text-decoration-line', 'underline');
      await choice.press('Space');
    }

    const highlight = choice.locator('path[pointer-events="none"]');
    const box = await label.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await expect(label).toHaveCSS('font-weight', '525');
    await expect(highlight).toHaveCSS('stroke-width', '3px');
    await expect(highlight).toBeVisible();
    await expect(choice).toHaveAttribute('aria-pressed', 'false');
    await page.mouse.move(1, 1);
    await expect(highlight).toBeHidden();
    await expect(label).toHaveCSS('font-weight', '450');
    await page.mouse.click(x, y);
    await expect(label).toHaveCSS('font-weight', '700');
    await expect(label).toHaveCSS('stroke', 'none');
    await expect(highlight).toHaveCSS('stroke-width', '3px');
    await expect(choice).toHaveCSS('outline-style', 'none');
    await page.mouse.move(1, 1);
    await expect(highlight).toHaveCSS('stroke-width', '3px');
    await expect(highlight).toBeVisible();

    if (name === 'Lemon') await page.getByRole('slider').press('Escape');
  }

  await svg.screenshot({ path: info.outputPath('overview.png') });
  await page.keyboard.press('Tab');
  await expect(svg.locator('g:focus-visible > text')).toHaveCSS(
    'text-decoration-line',
    'underline',
  );
  const fruits = svg.getByLabel('Fruits', { exact: true });
  const box = await fruits.locator('text').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByLabel('Overview')).toHaveCount(0);
  await expect(fruits).toHaveCSS('outline-style', 'none');
  const lemon = svg.getByLabel('Lemon', { exact: true });
  await expect(lemon.locator('text')).toHaveCSS('font-weight', '700');
  await svg.screenshot({ path: info.outputPath('fixed.png') });
});

for (const touch of [false, true]) {
  test.describe(touch ? 'phone wheel' : 'desktop wheel', () => {
    test.use({
      hasTouch: touch,
      viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    });

    test('selected fill and outline extend together and the tip opens intensity', async ({
      page,
    }) => {
      await roomDefault(page);
      await page.goto('/new-degustation');
      const wheel = page.locator('[data-aroma-wheel]');
      const lemon = wheel.getByLabel('Lemon', { exact: true });
      const fill = lemon.locator('path').first();
      const outline = lemon.locator('path[pointer-events="none"]');
      await expect(wheel.locator('circle[stroke-dasharray]')).toHaveAttribute('r', '965');
      await expect(fill).toHaveAttribute('d', /A980,980/);
      await lemon.press('Enter');
      await expect(fill).toHaveAttribute('d', /A995,995/);
      await expect(outline).toHaveAttribute('d', await fill.getAttribute('d'));
      await page.getByRole('slider').press('Escape');
      const { x, y } = await lemon.evaluate((sector) => {
        const point = new DOMPoint(0, -987).matrixTransform(sector.getScreenCTM());
        return { x: point.x, y: point.y };
      });

      if (touch) {
        await page.touchscreen.tap(x, y);
      } else {
        await page.mouse.click(x, y);
      }

      await expect(page.getByRole('slider')).toBeVisible();
      await expect(lemon).toHaveAttribute('aria-pressed', 'true');
      await page.getByRole('slider').press('Escape');
      await page.getByLabel('Remove Lemon', { exact: true }).click();
      await expect(lemon).toHaveAttribute('aria-pressed', 'false');
      await expect(fill).toHaveAttribute('d', /A980,980/);
    });
  });
}
