const { accept, endpoint, pattern, grant } = require('#browser/shared/api/protocol.js');
const { respond } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, readResponse, write } = require('#browser/shared/fixture.js');

test.skip(!process.env.MOCK_OAUTH);

async function openBookmark(guest, url, expected) {
  const pending = guest.waitForResponse(pattern('public/tastings/*/'));
  const page = await guest.goto(url);
  const result = await pending;
  expect(result.status()).toBe(expected);

  for (const response of [page, result]) {
    expect(await response.headerValues('x-robots-tag')).toEqual(['noindex']);
    expect(await response.headerValues('cache-control')).toEqual(['private, no-store']);
    expect(await response.headerValues('referrer-policy')).toEqual(['no-referrer']);
  }
}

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
  expect((await share(page, path, true)) === url).toBe(true);
});

test('settings and saved result privacy share one browser preference', async ({ page }) => {
  const { path } = await fixture(page);
  await page.goto('/settings');
  const preference = page.getByLabel('Clear my drafts on sign-out');
  await expect(page.getByText('Include my notes')).toHaveCount(0);
  await preference.click();
  await expect(preference).toBeChecked();
  await page.goto(path);
  await page.getByRole('button', { name: 'Privacy' }).click();
  await expect(page.getByRole('dialog')).toContainText('Include my notes');
  await expect(preference).toBeChecked();
  await preference.click();
  await expect(preference).not.toBeChecked();
  await page.goto('/settings');
  await expect(preference).toBeEnabled();
  await expect(preference).not.toBeChecked();
});

test('switching media invalidates the reviewed sharing proof in both directions', async ({
  page,
}) => {
  const { id, get } = await fixture(page);
  const target = grant(id);
  const json = 'application/json';
  const plain = await page.request.get(endpoint(target), {
    headers: { Accept: json },
    maxRedirects: 0,
  });
  const negotiated = await readResponse(page, target);
  const session = await get('session/');

  for (const [current, media] of [
    [plain, accept],
    [negotiated, json],
  ]) {
    expect(current.status()).toBe(200);
    const response = await page.request.patch(endpoint(target), {
      headers: { Accept: media, 'If-Match': current.headers().etag, 'X-CSRFToken': session.csrf },
      data: { enabled: true },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(412);
    expect(response.headers()['content-type']).toContain('application/problem+json');
    expect((await response.json()).status).toBe(412);
    expect((await get(target)).enabled).toBe(false);
  }
});

test('reviewing the public notice and selecting notes alone never creates a link', async ({
  page,
}) => {
  const { path, id, get } = await fixture(page);
  const writes = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.endsWith('/sharing/') && request.method() !== 'GET') {
      writes.push(request.method());
    }
  });
  await page.goto('/privacy');
  const policy = page.locator('main article');
  await expect(policy).toContainText('Saved records are private until you share');
  await expect(policy).toContainText('including notes only if enabled');
  await expect(policy).toContainText('Copies may remain elsewhere');
  await page.goto(path);
  const privacy = page.getByRole('button', { name: 'Privacy' });
  await privacy.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Private', { exact: true })).toBeVisible();
  await expect(dialog).toContainText('Anyone with the link can see the tea');
  await expect(dialog).toContainText('Moving this tasting to trash permanently revokes the link');
  const notes = dialog.getByLabel('Include my notes');
  await expect(notes).not.toBeChecked();
  await notes.check();
  await expect(dialog.getByLabel('Public link')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(privacy).toBeFocused();
  await privacy.click();
  await expect(notes).not.toBeChecked();
  expect(writes).toEqual([]);
  expect((await get(grant(id))).enabled).toBe(false);
});

test('anonymous historical result follows live tea corrections', async ({ page, newPage }) => {
  const { path, name, get, id } = await fixture(page, 'github', true, 'citrus');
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
    if (r.url().includes('/api/')) calls.push(r.url().includes('/public/tastings/'));
  });
  await guest.route(pattern('wheels/current/'), (r) => respond(r, { root: { children: [] } }));
  await openBookmark(guest, url, 200);
  await expect(guest.locator('footer')).toContainText('Anyone with the link can read and copy');
  await expect(guest.locator('footer')).toContainText('Notes appear only when shared');
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await expect(guest.getByText(/Corrected/)).toBeVisible();
  await expect(guest.getByText('Private notes about plum')).toHaveCount(0);
  await expect(guest.locator('[data-ring]')).toHaveCount(128);
  const savedLemon = page.locator('[data-tier=note][data-selected=true][aria-label*="Lemon"]');
  const color = await savedLemon.getAttribute('data-color');
  expect(color).toBeTruthy();
  await expect(
    guest.locator('[data-tier=note][data-selected=true][aria-label*="Lemon"]'),
  ).toHaveAttribute('data-color', color);

  for (const viewer of [page, guest]) {
    const group = viewer.locator('[data-tier=group][aria-label=Citrus]');
    await expect(group).toHaveAttribute('role', 'img');
    await group.click();
    await expect(
      viewer.locator('[data-family-browser], .picks select, [data-tier=note][role=button]'),
    ).toHaveCount(0);
  }

  await expect(guest.locator('[data-trigger=gallery]')).toHaveCount(0);
  await expect(guest.locator('svg[data-artwork]')).toHaveAttribute('data-artwork', 'citrus');
  expect(new URL(url).search).toBe('');
  expect(JSON.stringify(saved)).not.toMatch(/premium_styles|tasting_style/);
  const levels = guest.locator('.tray [data-intensity]');
  await expect(levels).toHaveText(['4', '2']);
  await expect(guest.getByRole('slider')).toHaveCount(0);
  await guest.getByRole('button', { name: 'Infusion 1' }).click();
  await expect(guest.locator('[data-selected=true]')).toHaveText('Lemon');
  await expect(guest.locator('[data-tier=family]').first()).toHaveAccessibleName('Greens');
  await expect(guest.locator('[data-ring="taste"][role="button"]')).toHaveCount(0);
  await guest.setViewportSize({ width: 390, height: 844 });
  await guest.locator('.switch').click();
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await expect(
    guest.locator('body:not(:has(#__next > [data-paper])), #__next > [data-paper]'),
  ).not.toHaveCSS('background-image', 'none');
  await guest.locator('.switch').click();
  await guest.locator('[data-tier=group][aria-label=Citrus]').press('Enter');
  await expect(guest.locator('[data-family-browser] [data-picked=true]')).toContainText('Lemon');
  await expect(
    guest.locator('[data-family-browser] [data-strength-id], .picks select'),
  ).toHaveCount(0);
  await expect(guest.locator('[data-family-browser] [role=region]')).toHaveJSProperty(
    'tabIndex',
    0,
  );
  await expect(guest.locator('.picks .tray [aria-pressed=true]')).toContainText('Infusion 1');
  await expect(levels).toHaveText(['4', '2']);
  expect(await guest.evaluate(() => window.draftReads)).toBe(0);
  expect(calls.length).toBeGreaterThan(0);
  expect(calls.every(Boolean)).toBe(true);
  await expect(guest.getByText(/Sign in|Edit metadata|Move to trash|My teas/)).toHaveCount(0);
  await expect(guest.getByText(/Privacy/)).toHaveCount(1);
  await expect(guest.locator('footer').getByRole('link', { name: 'Privacy' })).toHaveAttribute(
    'href',
    /^\/privacy\?lang=en&version=[\d.]+$/,
  );
  await expect(guest.getByRole('button', { name: 'Privacy' })).toHaveCount(0);
  await guest.close();
});

test('a separate visitor sees trash, restoration, and purge', async ({ page, newPage }) => {
  const { path, name } = await fixture(page, 'github', true);
  const url = await share(page, path);
  const guest = await newPage();

  async function verify(available) {
    await openBookmark(guest, url, available ? 200 : 404);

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
    await openBookmark(guest, url, 200);
    await expect(guest.locator('[data-aroma-wheel]')).toBeVisible();
    await expect(guest.getByText('Private notes about plum')).toHaveCount(0);
    const notes = page.getByLabel('Include my notes');
    await notes.click();
    await expect(page.getByText(/Notes visible/)).toBeVisible();
    await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(guest.getByText('Private notes about plum')).toBeVisible();
    await notes.click();
    await expect(page.getByText(/Notes hidden/)).toBeVisible();
    await guest.evaluate(() => window.dispatchEvent(new Event('pageshow')));
    await expect(guest.getByText('Private notes about plum')).toHaveCount(0);
    await button('Revoke link').click();
    await button('Cancel').click();
    await expect(button('Revoke link')).toBeFocused();
    expect((await link.inputValue()) === url).toBe(true);
    await button('Revoke link').click();
    await button('Stop sharing').click();
    await expect(button('Create new link')).toBeFocused();
    await button('Create new link').click();
    expect((await link.inputValue()) !== url).toBe(true);
    await expect(notes).not.toBeChecked();
    await guest.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(guest.getByText('Unavailable')).toBeVisible();
    await openBookmark(guest, url, 404);
  } finally {
    await guest.close();
  }
});
