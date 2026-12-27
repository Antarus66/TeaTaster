const { pattern, grant } = require('#browser/shared/api/protocol.js');
const { respond } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, write } = require('#browser/shared/fixture.js');

test.skip(!process.env.MOCK_OAUTH);

async function share(page, path, existing = false) {
  await page.goto(path);
  const privacy = page.getByRole('button', { name: 'Privacy' });
  await privacy.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Include my notes');

  if (!existing) await dialog.getByText('Create new link').click();

  const url = await dialog.getByLabel('Public link').inputValue();
  await dialog.getByText('Copy link').click();
  await expect(dialog.getByText(/Copied|Select and copy/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(privacy).toBeFocused();

  return url;
}

test('active URL survives reopening', async ({ page }) => {
  const { path } = await fixture(page);
  const url = await share(page, path);
  expect(await share(page, path, true)).toEqual(url);
});

test('anonymous historical result follows live tea corrections', async ({ page, newPage }) => {
  const { path, name, get, id } = await fixture(page, 'github', true);
  const url = await share(page, path);
  const saved = await get('tastings/' + id + '/');
  await write(page, 'teas/' + saved.tea.id + '/', { producer: 'Corrected' }, 'PATCH');
  const guest = await newPage();
  const calls = [];
  await guest.addInitScript(() => {
    const read = Storage.prototype.getItem;
    window.draftReads = 0;
    Storage.prototype.getItem = function (key) {
      if (key === 'tea.drafts') window.draftReads++;

      return read.call(this, key);
    };
  });
  guest.on('request', (r) => {
    if (r.url().includes('/api/')) calls.push(r.url());
  });
  await guest.route(pattern('wheels/current/'), (r) => respond(r, { root: { children: [] } }));
  const res = await guest.goto(url);
  expect(res.headers()['referrer-policy']).toBe('no-referrer');
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await expect(guest.getByText(/Corrected/)).toBeVisible();
  await expect(guest.getByText('Plum')).toHaveCount(0);
  await expect(guest.locator('[data-ring]')).toHaveCount(142);
  await expect(guest.locator('[data-trigger=gallery]')).toHaveCount(0);
  await expect(guest.locator('svg[data-artwork]')).toHaveAttribute('data-artwork', 'classic');
  expect(new URL(url).search).toBe('');
  expect(JSON.stringify(saved)).not.toMatch(/premium_styles|tasting_style/);
  const levels = guest.locator('.tray [data-intensity]');
  await expect(levels).toHaveText(['4', '2']);
  await expect(guest.getByRole('slider')).toHaveCount(0);
  await guest.getByRole('button', { name: 'Infusion 1' }).click();
  await expect(guest.locator('[data-selected=true]')).toHaveText('Lemon');
  await expect(guest.locator('[data-category] textPath').first()).toHaveText('Berries');
  await expect(guest.locator('[data-ring="taste"][role="button"]')).toHaveCount(0);
  await guest.setViewportSize({ width: 390, height: 844 });
  await guest.locator('.switch').click();
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await expect(
    guest.locator('body:not(:has(#__next > [data-paper])), #__next > [data-paper]'),
  ).not.toHaveCSS('background-image', 'none');
  await guest.locator('.switch').click();
  await expect(guest.locator('.picks [aria-pressed=true]')).toContainText('Infusion 1');
  await expect(levels).toHaveText(['4', '2']);
  expect(await guest.evaluate(() => window.draftReads)).toBe(0);
  expect(calls.every((path) => path.includes('/public/tastings/'))).toBe(true);
  await expect(guest.getByText(/Sign in|Privacy|Edit metadata|Move to trash|My teas/)).toHaveCount(
    0,
  );
  await guest.close();
});

test('a separate visitor sees trash, restoration, and purge', async ({ page, newPage }) => {
  const { path, name } = await fixture(page, 'github', true);
  const url = await share(page, path);
  const guest = await newPage();

  async function verify(available) {
    await guest.goto(url);

    if (available) {
      await expect(guest.getByRole('heading', { name })).toBeVisible();
    } else {
      await expect(guest.getByText('Unavailable')).toBeVisible();
    }

    await expect(guest.locator('.tray [data-intensity]')).toHaveText(available ? ['4', '2'] : []);
  }

  async function trash() {
    await page.getByRole('button', { name: 'Move to trash' }).click();
    await page.getByRole('button', { name: 'View deleted tastings' }).click();
    await expect(page.getByRole('dialog').getByText(new RegExp(name))).toBeVisible();
  }

  await verify(true);
  await trash();
  await verify(false);
  await page
    .locator('article')
    .filter({ hasText: name })
    .getByRole('button', { name: /^Restore / })
    .click();
  await expect(page.getByRole('dialog').getByText(new RegExp(name))).toHaveCount(0);
  await verify(false);
  await page.goto(path);
  await trash();
  await page.getByText('Empty trash').click();
  await page.getByText('Delete permanently').click();
  await expect(page.getByText('Trash is empty.')).toBeVisible();
  await verify(false);
  await guest.close();
});

test('owner consent, copy fallback, cancellation, revocation and replacement', async ({
  page,
  newPage,
}) => {
  const { path, id, get } = await fixture(page);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw Error('denied');
        },
      },
    }),
  );
  await page.goto(path);
  const button = (name) => page.getByRole('button', { name, exact: true });
  const endpoint = pattern(grant('*'));
  await page.route(endpoint, (route) => route.abort());
  await button('Privacy').click();
  await expect(button('Retry')).toBeVisible();
  await page.unroute(endpoint);
  await button('Retry').click();
  await expect(button('Create new link')).toBeVisible();
  expect((await get(grant(id))).path).toBeNull();
  await button('Create new link').click();
  const link = page.getByLabel('Public link');
  const url = await link.inputValue();
  await button('Copy link').click();
  await expect(page.getByText(/Select and copy/)).toBeVisible();
  const guest = await newPage();
  try {
    await guest.goto(url);
    await expect(guest.locator('[data-aroma-wheel]')).toBeVisible();
    await expect(guest.getByText('Plum')).toHaveCount(0);
    const notes = page.getByLabel('Include my notes');
    await notes.click();
    await expect(page.getByText(/Notes visible/)).toBeVisible();
    await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(guest.getByText('Plum')).toBeVisible();
    await notes.click();
    await expect(page.getByText(/Notes hidden/)).toBeVisible();
    await guest.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await expect(guest.getByText('Plum')).toHaveCount(0);
    await button('Revoke link').click();
    await button('Cancel').click();
    await expect(button('Revoke link')).toBeFocused();
    expect(await link.inputValue()).toBe(url);
    await button('Revoke link').click();
    await button('Stop sharing').click();
    await expect(button('Create new link')).toBeFocused();
    await button('Create new link').click();
    expect(await link.inputValue()).not.toBe(url);
    await expect(notes).not.toBeChecked();
    await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(guest.getByText('Unavailable')).toBeVisible();
  } finally {
    await guest.close();
  }
});
