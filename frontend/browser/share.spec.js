const { test, expect } = require('@playwright/test');
const { fixture, write } = require('./fixture');
test.skip(!process.env.MOCK_OAUTH);
async function share(page, path) {
  await page.goto(path);
  await page.getByText('Share', { exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('notes');
  await page.getByText('Get permanent link').click();
  const url = await page.getByLabel('Public URL').inputValue();
  await page.getByText('Copy link').click();
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByText('Close', { exact: true }).click();
  return url;
}
test('permanent URL survives reopening', async ({ page }) => {
  const { path } = await fixture(page);
  const url = await share(page, path);
  expect(await share(page, path)).toEqual(url);
});
test('anonymous historical result follows live tea corrections', async ({ page, browser }) => {
  const { path, name, get, id } = await fixture(page, 'github', true);
  const url = await share(page, path);
  const saved = await get('tastings/' + id + '/');
  await write(page, 'teas/' + saved.tea.id + '/', { producer: 'Corrected' }, 'PATCH');
  const guest = await browser.newPage();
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
  await guest.route('**/wheels/current/', (r) => r.fulfill({ json: { root: { children: [] } } }));
  const res = await guest.goto(url);
  expect(res.headers()['referrer-policy']).toBe('no-referrer');
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await expect(guest.getByText(/Corrected/)).toBeVisible();
  await expect(guest.getByText('Plum')).toBeVisible();
  await expect(guest.locator('[data-ring]')).toHaveCount(142);
  const levels = guest.locator('.tray [data-intensity]');
  await expect(levels).toHaveText(['4', '2']);
  await expect(guest.getByRole('slider')).toHaveCount(0);
  await guest.getByRole('button', { name: 'Infusion 1' }).click();
  await expect(guest.locator('[data-selected=true]')).toHaveText('Lemon');
  await expect(guest.locator('[data-category] textPath').first()).toHaveText('Berries');
  await expect(guest.locator('[data-ring="taste"][role="button"]')).toHaveCount(0);
  await guest.setViewportSize({width:390,height:844});
  await guest.locator('.switch').click();
  await expect(guest.getByRole('heading',{name})).toBeVisible();
  await expect(guest.locator('body:not(:has(#__next > [data-paper])), #__next > [data-paper]')).not.toHaveCSS('background-image','none');
  await guest.locator('.switch').click();
  await expect(guest.locator('.picks [aria-pressed=true]')).toContainText('Infusion 1');
  await expect(levels).toHaveText(['4', '2']);
  expect(await guest.evaluate(() => window.draftReads)).toBe(0);
  expect(calls.every((path) => path.includes('/public/tastings/'))).toBe(true);
  await expect(guest.getByText(/Sign in|Share|Edit metadata|Move to trash|My teas/)).toHaveCount(0);
  await guest.close();
});
test('a separate visitor sees trash, restoration, and purge', async ({ page, browser }) => {
  const { path, name } = await fixture(page, 'github', true);
  const url = await share(page, path);
  const guest = await browser.newPage();
  async function verify(available) {
    await guest.goto(url);
    if (available) await expect(guest.getByRole('heading', { name })).toBeVisible();
    else await expect(guest.getByText('Unavailable')).toBeVisible();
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
  await page.locator('article').filter({ hasText: name }).getByRole('button', { name: /^Restore / }).click();
  await expect(page.getByRole('dialog').getByText(new RegExp(name))).toHaveCount(0);
  await verify(true);
  await page.goto(path);
  await trash();
  await page.getByText('Empty trash').click();
  await page.getByText('Delete permanently').click();
  await expect(page.getByText('Trash is empty.')).toBeVisible();
  await verify(false);
  await guest.close();
});
