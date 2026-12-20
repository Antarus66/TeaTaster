const { test, expect } = require('@playwright/test');
const { fixture, write } = require('./fixture');
test.skip(!process.env.MOCK_OAUTH);
test('timeline filters and metadata', async ({ page }) => {
  const { name } = await fixture(page);
  await page.getByLabel('Tea name').fill(name);
  await page.getByText('Filter', { exact: true }).click();
  await page.getByRole('link', { name }).click();
  await page.getByText('Edit metadata').click();
  await page.getByRole('combobox', { name: 'Rating' }).selectOption('5');
  await page.getByText('Apply corrections').click();
  await expect(page.getByText('★★★★★', { exact: true })).toBeVisible();
  await page.goto('/');
  await page.getByLabel('Tea name').fill(name);
  await page.getByLabel('Rating').selectOption('3');
  await page.getByText('Filter', { exact: true }).click();
  await expect(page.getByText('No tastings found.')).toBeVisible();
  await page.getByText('Clear filters').click();
  await expect(page.getByRole('link', { name })).toBeVisible();
});
test('Taste again only carries the active tea', async ({ page }) => {
  const { path, wheel, name, get, id } = await fixture(page);
  const saved = await get('tastings/' + id + '/');
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon').press('Enter');
  await page.goto(path);
  await page.route('**/wheels/current/', (r) =>
    r.fulfill({ json: { ...wheel, id: wheel.id + 1 } }),
  );
  await page.getByText('Taste again').click();
  await page.getByText('Discard and start new').click();
  await expect(page).toHaveURL(/new-degustation/);
  await expect(page.locator('[data-ring]')).toHaveCount(142);
  const draft = await page.evaluate(
    () => Object.values(JSON.parse(localStorage['tea.drafts']).slots).flat()[0],
  );
  expect(draft.wheel.id).toBe(wheel.id + 1);
  expect(draft.picks).toEqual({});
  expect(draft.tea).toBe(saved.tea.id);
  expect(Date.parse(draft.started)).toBeGreaterThan(Date.parse(saved.started_at));
  await page.getByLabel('Lemon').press('Enter');
  await page.getByText('Save', { exact: true }).click();
  await expect(page.getByLabel('Personal tea')).toHaveValue(String(saved.tea.id));
  await write(page, 'teas/' + saved.tea.id + '/', { archive: true }, 'PATCH');
  await page.goto(path);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('Taste again')).toHaveCount(0);
});
test('cancel purge, restore, then empty confirmed trash', async ({ page }) => {
  const { path, name } = await fixture(page);
  async function trash() {
    await page.goto(path);
    await page.getByText('Move to trash').click();
    await page.getByText('Trash', { exact: true }).click();
    await expect(page.getByText(new RegExp(name))).toBeVisible();
    await page.getByText('Empty trash').click();
  }
  await trash();
  await page.getByText('Cancel').click();
  await page.locator('article').filter({ hasText: name }).getByText('Restore').click();
  await expect(page.getByText(new RegExp(name))).toHaveCount(0);
  await page.getByText('History', { exact: true }).click();
  await expect(page.getByRole('link', { name })).toBeVisible();
  await trash();
  await page.getByText('Delete permanently').click();
  await expect(page.getByText('Trash is empty.')).toBeVisible();
  await page.getByText('History', { exact: true }).click();
  await expect(page.getByText('Clear filters')).toBeVisible();
  await expect(page.getByRole('link', { name })).toHaveCount(0);
});
