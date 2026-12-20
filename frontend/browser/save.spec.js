const { test, expect } = require('@playwright/test');
const { login } = require('./login');
test.skip(!process.env.MOCK_OAUTH);
test('guest Save leads to account draft even on cancel', async ({ page }) => {
  let posts = 0;
  page.on('request', (req) => {
    if (req.url().includes('tastings/') && req.method() === 'POST') posts++;
  });
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon').press('Enter');
  await page.getByText('Save', { exact: true }).click();
  await login(page, 'github', false, true);
  await expect(page.getByLabel('Personal tea')).toBeVisible();
  await page.getByText('Cancel').click();
  await page.reload();
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(1);
  expect(posts).toBe(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest),
  ).toBeUndefined();
});
test('unavailable tea stays visible as a conflict', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Lemon').press('Enter');
  await page.route('**/teas/', (r) =>
    r.fulfill({ json: [{ id: 9, name: 'Old', type_name: 'Black' }] }),
  );
  await page.getByText('Save', { exact: true }).click();
  await page.getByLabel('Personal tea').selectOption('9');
  await page.getByText('Cancel').click();
  await page.route('**/teas/', (r) => r.fulfill({ json: [] }));
  await page.getByText('Save', { exact: true }).click();
  await expect(page.getByText(/Tea unavailable/)).toBeVisible();
  await expect(page.getByLabel('Personal tea')).toHaveValue('9');
  await page.getByLabel('Personal tea').selectOption('');
  await expect(page.getByLabel('Tea name')).toBeVisible();
  await page.getByText('Confirm save').click();
  await expect(page.getByLabel('Tea name')).toBeFocused();
});
test('lost response retries the original body once and clears matching draft', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Lemon').press('Enter');
  await page.getByText('Save', { exact: true }).click();
  const name = 'Inline ' + Date.now();
  await page.getByLabel('Tea name').fill(name);
  await page.getByLabel('Tea type').selectOption({ label: 'Oolong' });
  await page.getByLabel('Notes').fill('Honey');
  const bodies = [],
    responses = [];
  await page.route('**/api/v1/tastings/', async (r) => {
    bodies.push(r.request().postDataJSON());
    const res = await r.fetch();
    responses.push(await res.json());
    if (bodies.length === 1) return r.abort();
    await r.fulfill({ response: res });
  });
  await page.getByText('Confirm save').click();
  await expect(page.getByText(/Save not confirmed/)).toBeVisible();
  await page.reload();
  await page.getByText('Save', { exact: true }).click();
  await page.getByText('Retry save').click();
  await expect(page).toHaveURL(/saved=/);
  expect(bodies[1]).toEqual(bodies[0]);
  expect(responses[1]).toEqual(responses[0]);
  expect(bodies[0].groups[0]).not.toHaveProperty('number');
  expect(
    (await (await page.request.get('/api/v1/teas/')).json()).filter((t) => t.name === name),
  ).toHaveLength(1);
  expect(
    await page.evaluate(() => Object.values(JSON.parse(localStorage['tea.drafts']).slots).flat()),
  ).toHaveLength(0);
});
test('disabled save excludes hidden assignments and measurements after reload', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await login(page);
  const track = page.getByText('Track infusions');
  const save = page.getByText('Save', { exact: true });
  await track.click();
  await page.getByLabel('Lemon').press('Enter');
  await expect(page.getByText('#1 Lemon')).toBeVisible();
  await save.click();
  await page.getByLabel('Temperature (°C)').fill('82');
  await page.getByText('Cancel').click();
  await track.click();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  await page.reload();
  await save.click();
  await expect(page.getByLabel('Temperature (°C)')).toHaveValue('');
  await page.getByLabel('Water (ml)').fill('170');
  await page.getByLabel('Tea name').fill('Hidden values');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByText('Cancel').click();
  await track.click();
  await expect(page.getByText('#1 Lemon')).toBeVisible();
  await save.click();
  await expect(page.getByLabel('Temperature (°C)')).toHaveValue('82');
  await page.getByText('Cancel').click();
  await track.click();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  await save.click();
  await page.getByText('Confirm save').click();
  await expect(page).toHaveURL(/saved=/);
  const id = new URL(page.url()).searchParams.get('saved');
  const saved = await (await page.request.get('/api/v1/tastings/' + id + '/')).json();
  expect(saved.tracking).toBe(false);
  expect(saved.groups).toHaveLength(1);
  expect(saved.groups[0]).not.toHaveProperty('number');
  expect(saved.groups[0].temperature).toBeNull();
  expect(saved.groups[0].volume).toBe(170);
});
