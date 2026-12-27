const { pattern } = require('#browser/shared/api/protocol.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { write, issue, allTeas } = require('#browser/shared/fixture.js');

test('manage a tea independently', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  await page.goto('/');
  await login(page);
  await page.getByLabel('Open menu').click();
  await page.getByText('My teas').click();
  const name = 'Jasmine ' + Date.now();
  await page.getByText('Add a tea').click();
  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByRole('combobox', { name: 'Type', exact: true }).selectOption({ label: 'Green' });
  await page.getByText('Save', { exact: true }).click();
  const row = page.getByRole('article').filter({ hasText: name });
  await expect(row).toBeVisible();
  const teas = async () => (await allTeas(page)).find((x) => x.name === name);
  const id = (await teas()).id;
  await write(page, 'teas/' + id + '/', { year: 2025 }, 'PATCH');
  await page.reload();
  await row.getByRole('button', { name: /^Edit / }).click();
  await expect(page.getByLabel('Harvest year')).toHaveCount(0);
  await page.getByLabel('Producer').fill('Mountain Farm');
  await page.setViewportSize({ width: 320, height: 568 });
  await page.getByText('Save', { exact: true }).click();
  await expect(row).toContainText('Mountain Farm');
  expect((await teas()).year).toBe(2025);
  await row.getByRole('button', { name: /^Archive / }).click();
  await expect(row).toHaveCount(0);
  await page.getByRole('button', { name: 'Show archived teas' }).click();
  await expect(row).toBeVisible();
  const restore = row.getByRole('button', { name: 'Restore ' + name });
  await expect(restore.locator('svg')).toBeVisible();
  await page.route(pattern('teas/' + id + '/'), (route) => route.abort(), { times: 1 });
  await restore.click();
  await expect(page.getByRole('dialog').getByRole('alert')).toBeVisible();
  await restore.click();
  await expect(page.getByRole('dialog').getByText(name)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(row).toContainText('Mountain Farm');
  expect((await teas()).year).toBe(2025);
  await page.getByLabel('Open menu').click();
  const home = page.getByRole('navigation').getByRole('link', { name: 'Tea Taster' });
  await expect(home).toHaveAttribute('href', '/');
  await home.click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await page.goto('/new-degustation');
  await expect(page.locator('#tea-choice')).toContainText(name);
});

test('archiving with unsaved edits keeps them intact and leaves old results readable', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { fixture } = require('#browser/shared/fixture.js');
  const { name, get, id, path } = await fixture(page);
  const saved = await get('tastings/' + id + '/');
  const link = await issue(page, 'tastings/' + id + '/');
  await page.goto('/collection');
  const active = page.getByRole('article').filter({ hasText: name });
  await active.getByRole('button', { name: /^Edit / }).click();
  await page.getByLabel('Producer').fill('Cancelled');
  await page.getByText('Cancel').click();
  await expect(active).toContainText('Farm');
  await page.getByText('Add a tea').click();
  await page.getByText('Save', { exact: true }).click();
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
  await page.getByLabel('Name', { exact: true }).fill('Unsaved');
  await page.getByRole('button', { name: 'Show archived teas' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Show archived teas' })).toBeFocused();
  await page.route(pattern('teas/' + saved.tea.id + '/'), (route) => route.abort(), { times: 1 });
  await active.getByRole('button', { name: /^Archive / }).click();
  await expect(page.locator('.listing [role=alert]')).toBeVisible();
  await active.getByRole('button', { name: /^Archive / }).click();
  await expect(active).toHaveCount(0);
  await page.getByRole('button', { name: 'Show archived teas' }).click();
  await expect(active).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Unsaved');
  await page.goto(path);
  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('Taste again')).toHaveCount(0);
  const guest = await newPage();
  await guest.goto(link.path);
  await expect(guest.getByRole('heading', { name })).toBeVisible();
  await guest.close();
  await page.goto('/new-degustation');
  await expect(page.locator('#tea-choice')).toBeEnabled();
  await expect(page.locator('#tea-choice')).not.toContainText(name);
});
