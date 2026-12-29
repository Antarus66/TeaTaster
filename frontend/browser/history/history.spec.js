const { pattern } = require('#browser/shared/api/protocol.js');
const { respond } = require('#browser/shared/api/mocks.js');
const { filter } = require('#browser/history/filters.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, write } = require('#browser/shared/fixture.js');

test.skip(!process.env.MOCK_OAUTH);

test('timeline filters and metadata', async ({ page }) => {
  const { name } = await fixture(page);
  await filter(page, 'name', name);

  await page.getByRole('link', { name }).click();
  await page.getByText('Edit metadata').click();
  await page.getByRole('combobox', { name: 'Rating' }).selectOption('5');
  await page.getByText('Apply corrections').click();
  await expect(page.getByRole('img', { name: /Rating 5/ })).toBeVisible();
  await page.goto('/');
  await filter(page, 'name', name);
  await filter(page, 'rating', '3');

  await expect(page.getByText('No tastings match these filters')).toBeVisible();
  await page.locator('.filters').getByText('Clear all').click();
  await expect(page.getByRole('link', { name })).toBeVisible();
});

test('Taste again only carries the active tea', async ({ page }) => {
  const { path, wheel, name, get, id } = await fixture(page);
  const saved = await get('tastings/' + id + '/');
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.goto(path);
  await page.route(pattern('wheels/current/'), (r) => respond(r, { ...wheel, id: wheel.id + 1 }));
  await page.getByText('Taste again').click();
  await page.getByText('Discard and start new').click();
  await expect(page).toHaveURL(/new-degustation/);
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  const draft = await page.evaluate(
    () => Object.values(JSON.parse(localStorage['tea.drafts']).slots).flat()[0],
  );
  expect(draft.wheel.id).toBe(wheel.id + 1);
  expect(draft.picks).toEqual({});
  expect(draft.tea).toBe(saved.tea.id);
  expect(Date.parse(draft.started)).toBeGreaterThan(Date.parse(saved.started_at));
  await page.getByLabel('Lemon', { exact: true }).press('Enter');

  await expect(page.locator('#tea-choice')).toHaveValue(String(saved.tea.id));
  await write(page, 'teas/' + saved.tea.id + '/', { archive: true }, 'PATCH');
  await page.goto(path);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('Taste again')).toHaveCount(0);
});

test('cancel purge, restore, then empty confirmed trash', async ({ page }) => {
  const { path, name } = await fixture(page);

  async function trash() {
    await page.goto(path);
    await page.getByRole('button', { name: 'Move to trash' }).click();
    await page.getByRole('button', { name: 'View deleted tastings' }).click();
    await expect(page.getByRole('dialog').getByText(new RegExp(name))).toBeVisible();
    await page.getByText('Empty trash').click();
  }

  await trash();
  await page.getByText('Cancel').click();
  await page
    .locator('article')
    .filter({ hasText: name })
    .getByRole('button', { name: /^Restore / })
    .click();
  await expect(page.getByRole('dialog').getByText(new RegExp(name))).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name })).toBeVisible();
  await trash();
  await page.getByText('Delete permanently').click();
  await expect(page.getByText('Trash is empty.')).toBeVisible();
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Filters', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name })).toHaveCount(0);
});

test('all seven filters preserve the complete original picks and corrected tea', async ({
  page,
}) => {
  const { name, get, id } = await fixture(page);
  const saved = await get('tastings/' + id + '/');
  const today = await page.evaluate(
    (start) => new Date(start).toLocaleDateString('sv-SE'),
    saved.started_at,
  );
  const calls = [];
  page.on('request', (req) => {
    if (/tastings\/\d+\/|wheels\//.test(req.url())) calls.push(req.url());
  });
  await page.reload();
  await page.setViewportSize({ width: 390, height: 844 });
  const card = page.locator('.record').filter({ hasText: name });
  await expect(card).toBeInViewport();

  for (const [k, v] of Object.entries({
    name,
    type: String(saved.tea.type),
    producer: 'fa',
    aroma: saved.groups[0].picks[0],
    start: today,
    end: today,
    rating: '3',
  })) {
    await filter(page, k, v);
  }

  await expect(page.locator('.filters .pill')).toHaveCount(7);
  const strip = page.locator('.filters>div');
  expect(await strip.evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(true);
  await expect(card.locator('.pill')).toHaveCount(2);
  await expect(card.locator('.pill').filter({ hasText: 'Lemon' })).toHaveCSS(
    'background-color',
    'rgb(221, 148, 95)',
  );
  await expect(card.locator('.chips button')).toHaveCount(0);
  await expect(card.locator('button,[aria-haspopup]')).toHaveCount(0);
  await expect(card.getByRole('link')).toHaveAccessibleName(name);
  await expect(card.locator('time')).not.toContainText(':');
  expect(calls).toEqual([]);
  await filter(page, 'rating', '5');
  await expect(page.getByText('No tastings match these filters')).toBeVisible();
  await page.getByLabel('Remove Rating').click();
  await expect(card).toBeVisible();
  await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.filters .pill')).toHaveCount(6);
  await page.locator('.filters').getByText('Clear all').click();
  await expect(page.locator('.filters .pill')).toHaveCount(0);
  await write(page, 'teas/' + saved.tea.id + '/', { producer: 'New producer' }, 'PATCH');
  await page.reload();
  await expect(card).toContainText('New producer');
  await expect(card.locator('.pill')).toHaveCount(2);
  const timestamp = await card.locator('time').getAttribute('datetime');
  await card.getByRole('link', { name }).click();
  await page.waitForURL('**/tastings/' + id);
  await expect(page.locator('.record')).toHaveCount(0);
  await expect(page.locator('time')).toHaveAttribute('datetime', timestamp);
  await expect(page.locator('time')).toContainText(/\d{2}:\d{2}:\d{2}/);
  const lemons = page.locator('button[aria-pressed] span').getByText('Lemon', { exact: true });
  await expect(lemons).toHaveCount(2);

  for (const lemon of await lemons.all()) {
    await expect(lemon.locator('..')).toHaveCSS('background-color', 'rgb(221, 148, 95)');
  }
});

test('trash bookmark, retry, drawer focus and filter retention', async ({ page }) => {
  await fixture(page);
  await page.route(pattern('trash/'), (route) => route.abort());
  await page.goto('/trash');
  const drawer = page.getByRole('dialog', { name: 'Deleted tastings' });
  await expect(drawer.getByRole('alert')).toBeVisible();
  await page.unroute(pattern('trash/'));
  await drawer.getByRole('button', { name: 'Retry' }).click();
  await expect(drawer.getByRole('alert')).toHaveCount(0);
  await expect(drawer.getByText(/Trash is empty|Empty trash/)).toBeVisible();
  await expect.poll(() => drawer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/$/);
  await filter(page, 'name', 'No matches here');
  const bin = page.getByRole('button', { name: 'View deleted tastings' });
  await bin.click();
  await expect(drawer).toBeVisible();
  await page.mouse.click(10, 300);
  await expect(bin).toBeFocused();
  await expect(page.locator('.filters')).toContainText('No matches here');
});

test.describe('member calendar on a short phone', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } });
  test('a saved tasting opens on tap and keeps the original criteria', async ({ page }) => {
    const { name } = await fixture(page);
    await page.goto('/');
    await filter(page, 'name', name);
    const calendar = page.getByRole('region', { name: 'Tasting calendar' });
    await expect(calendar).toContainText('1 tasting · 1 day');
    const marked = calendar.getByRole('button', { name: /, 1 tasting$/ });
    await marked.tap();
    await expect(page.getByRole('link', { name })).toBeInViewport();
    await expect(page.locator('.filters')).toContainText(name);
    await page.getByRole('button', { name: /Remove Day/ }).tap();
    await expect(marked).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.filters')).toContainText(name);
  });
});
