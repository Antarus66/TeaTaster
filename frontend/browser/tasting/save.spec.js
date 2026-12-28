const { pattern, matches, dataOf } = require('#browser/shared/api/protocol.js');
const { respond, reject, terms } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { allTeas, read } = require('#browser/shared/fixture.js');
const { login } = require('#browser/shared/login.js');

test.skip(!process.env.MOCK_OAUTH);

test('guest provider sign-in claims the draft before Save', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let posts = 0;
  page.on('request', (req) => {
    if (req.url().includes('tastings/') && req.method() === 'POST') posts++;
  });
  await page.goto('/new-degustation');
  await page.locator('[data-tier=group][aria-label=Citrus]').press('Enter');
  await page.getByRole('button', { name: 'Lemon', exact: true }).press('Enter');
  await page.locator('.switch').click();
  await login(page, 'github', false, 'details');
  await expect(page.locator('#tea-choice')).toBeVisible();

  await page.reload();
  await expect(page.locator('[data-tier=group] circle')).toHaveCount(1);
  await page.locator('[data-tier=group][aria-label=Citrus]').press('Enter');
  await expect(page.getByRole('button', { name: 'Lemon', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(posts).toBe(0);
  expect(
    await page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest),
  ).toBeUndefined();
});

test('unavailable tea stays visible as a conflict', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await expect(page.getByLabel('Remove Lemon')).toBeVisible();
  const teaList = matches('teas/');
  await page.route(teaList, (r) =>
    respond(r, {
      results: [{ id: 9, type: 1, archived_at: null, name: 'Old', type_name: 'Black' }],
      next: null,
    }),
  );

  await page.reload();
  await page.locator('#tea-choice').selectOption('9');

  await page.waitForFunction(() =>
    Object.values(JSON.parse(localStorage['tea.drafts']).slots)
      .flat()
      .some((draft) => draft.tea === 9),
  );

  // Keep the outage active across development remounts until the user retries.
  const unavailable = (route) => route.abort();
  await page.route(teaList, unavailable);
  await page.reload();
  await expect(page.getByText('Retry', { exact: true })).toBeVisible();
  await expect(page.locator('#tea-choice')).toHaveValue('9');
  await expect(page.getByText(/Tea unavailable/)).toHaveCount(0);
  await page.unroute(teaList, unavailable);
  await page.getByText('Retry', { exact: true }).click();
  await expect(page.locator('#tea-choice')).toBeEnabled();
  await expect(page.locator('#tea-choice')).toHaveValue('9');
  await page.route(teaList, (r) => respond(r, { results: [], next: null }));

  await page.reload();
  await expect(page.getByText(/Tea unavailable/)).toBeVisible();
  await expect(page.locator('#tea-choice')).toHaveValue('9');
  await page.getByText('New tea').click();
  await expect(page.getByLabel('Tea name')).toBeVisible();
  await page.getByText('Save tasting').click();
  await expect(page.getByLabel('Tea name')).toBeFocused();
});

test('lost response retries the original body once and clears matching draft', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');

  await page.getByText('New tea').click();
  const name = 'Inline ' + Date.now();
  await page.getByLabel('Tea name').fill(name);
  await page.getByLabel('Tea type').selectOption({ label: 'Oolong' });
  await page.getByRole('textbox', { name: 'Notes', exact: true }).fill('Honey');
  const bodies = [];
  const responses = [];
  await page.route(pattern('tastings/'), async (r) => {
    if (r.request().method() !== 'POST') return r.fallback();

    bodies.push(r.request().postDataJSON());
    const res = await r.fetch();
    responses.push(await dataOf(res));

    if (bodies.length === 1) return r.abort();

    await r.fulfill({ response: res });
  });
  await page.getByText('Save tasting').click();
  await expect(page.getByText(/Save not confirmed/)).toBeVisible();

  // A retry can fail before the write, even with an invalid-input problem.
  const stored = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  const locked = await stored();
  await page.route(pattern('session/'), (route) => reject(route, 400), { times: 1 });
  const denied = page.waitForResponse(pattern('session/'));
  await page.getByText('Retry save').click();
  expect((await denied).status()).toBe(400);
  await expect(page.getByText(/Save not confirmed/)).toBeVisible();
  expect(await stored()).toBe(locked);
  expect(bodies).toHaveLength(1);

  for (const [width, height] of [
    [320, 568],
    [740, 360],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.switch')).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Notes', exact: true })).toBeDisabled();
    await page.getByText('Retry save').scrollIntoViewIfNeeded();
    await expect(page.getByText('Retry save')).toBeInViewport();
  }

  const agreements = await offerRenewal(page);
  await page.getByText('Retry save').click();
  await approve(page);
  await expect(page.getByText('Retry save')).toBeEnabled();
  expect(agreements).toHaveLength(1);
  expect(await stored()).toBe(locked);
  expect(bodies).toHaveLength(1);
  await page.getByText('Retry save').click();
  await expect(page).toHaveURL(/saved=/);
  expect(bodies[1]).toEqual(bodies[0]);
  expect(responses[1]).toEqual(responses[0]);
  expect(bodies[0].groups[0]).not.toHaveProperty('number');
  expect((await allTeas(page)).filter((t) => t.name === name)).toHaveLength(1);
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

  await track.click();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await expect(page.getByLabel('Remove Lemon · Infusion 1', { exact: true })).toBeVisible();

  await page.getByLabel('Temperature (°C)').fill('82');

  await track.click();
  await expect(page.getByLabel('Track infusions')).not.toBeChecked();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  await page.reload();

  await expect(page.getByLabel('Temperature (°C)')).toHaveValue('');
  await page.getByLabel('Water (ml)').fill('170');
  await page.getByText('New tea').click();
  await page.getByLabel('Tea name').fill('Hidden values');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });

  await track.click();
  await expect(page.getByLabel('Remove Lemon · Infusion 1', { exact: true })).toBeVisible();

  await expect(page.getByLabel('Temperature (°C)')).toHaveValue('82');

  await track.click();
  await expect(page.getByLabel('Track infusions')).not.toBeChecked();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);

  await page.getByText('Save tasting').click();
  await expect(page).toHaveURL(/saved=/);
  const id = new URL(page.url()).searchParams.get('saved');
  const saved = await read(page, 'tastings/' + id + '/');
  expect(saved.tracking).toBe(false);
  expect(saved.groups).toHaveLength(1);
  expect(saved.groups[0]).not.toHaveProperty('number');
  expect(saved.groups[0].temperature).toBeNull();
  expect(saved.groups[0].volume).toBe(170);
});

test('invalid input never locks or sends a draft before correction', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  const agreements = await offerRenewal(page);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.getByText('New tea').click();
  const name = page.getByLabel('Tea name');
  await name.fill('   ');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  let writes = 0;
  page.on('request', (req) => {
    if (req.method() === 'POST' && matches('tastings/')(new URL(req.url()))) writes++;
  });
  const save = page.getByText('Save tasting', { exact: true });
  await save.click();
  await expect(page.getByText(/Could not save/)).toBeVisible();
  await expect(name).toBeEditable();
  expect(writes).toBe(0);
  expect(agreements).toEqual([]);
  await page.route(pattern('account/terms/'), (route) => {
    const notice = terms('notice');
    notice.receipt = { ...terms('current').receipt, version: '0.9.0' };
    expect(route.request().method()).toBe('GET');
    return respond(route, notice);
  });
  await page.reload();
  await expect(page.getByText('Terms updated')).toBeVisible();
  await expect(page.getByText('Review terms', { exact: true })).toHaveCount(0);
  await expect(name).toBeEditable();
  await name.fill('Corrected ' + Date.now());
  await save.click();
  await expect(page).toHaveURL(/saved=/);
  expect(writes).toBe(1);
});

test('offline and rejected requests leave editable values, conflicts keep the pending draft', async ({
  page,
  context,
}) => {
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.getByText('New tea').click();
  await page.getByLabel('Tea name').fill('Recovery');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  const save = page.getByText('Save tasting', { exact: true });
  await context.setOffline(true);
  await save.click();
  await expect(page.getByText(/Saving requires a connection/)).toBeVisible();
  await context.setOffline(false);
  let status = 400;
  await page.route(pattern('tastings/'), (r) =>
    r.request().method() === 'POST' ? reject(r, status, 'unavailable') : r.fallback(),
  );
  await save.click();
  await expect(page.getByText(/Could not save/)).toBeVisible();
  await expect(page.getByLabel('Tea name')).toHaveValue('Recovery');
  status = 409;
  await save.click();
  await expect(page.getByText(/different tasting/)).toBeVisible();
  await expect(page.getByLabel('Tea name')).toBeDisabled();
  await page.reload();
  await expect(page.getByLabel('Tea name')).toHaveValue('Recovery');
  await expect(page.getByText('Retry save')).toBeVisible();
});

async function offerRenewal(page) {
  let accepted = false;
  const agreements = [];
  await page.route(pattern('account/terms/'), (route) => {
    if (route.request().method() === 'POST') {
      agreements.push(route.request().postDataJSON());
      accepted = true;
    }

    return respond(route, terms(accepted ? 'current' : 'required'));
  });
  await page.reload();
  await page.getByRole('button', { name: 'Continue without accepting' }).click();
  await expect(page.getByText('Review terms', { exact: true })).toHaveCount(0);
  return agreements;
}

async function approve(page) {
  const panel = page.getByRole('main');
  const submit = panel.getByRole('button', { name: 'Accept terms' });
  await expect(submit).toBeDisabled();
  await panel.getByRole('checkbox').check();
  await submit.click();
  await expect(page.getByRole('heading', { name: 'Review terms' })).toHaveCount(0);
}

test('Account and Save reopen deferred terms without losing a tracked tasting or submitting it', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await login(page);
  const agreements = await offerRenewal(page);
  let writes = 0;
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().includes('tastings/')) writes++;
  });
  await page.getByText('Track infusions').click();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const lemon = page.getByLabel('Remove Lemon · Infusion 1', { exact: true });
  await expect(lemon).toBeVisible();
  await page.getByLabel('Temperature (°C)').fill('82');
  await page.getByText('New tea').click();
  const name = 'Renewal ' + Date.now();
  await page.getByLabel('Tea name').fill(name);
  await page.getByLabel('Tea type').selectOption({ label: 'Oolong' });
  const notes = page.getByRole('textbox', { name: 'Notes', exact: true });
  await notes.fill('Honey after the first infusion');
  const snapshot = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  await expect.poll(snapshot).toContain('Honey after the first infusion');
  const original = await snapshot();
  const visit = async (name) => {
    await page.getByRole('button', { name: 'Profile menu' }).click();
    await page.getByRole('menuitem', { name, exact: true }).click();
  };
  await visit('Account');
  await expect(page.getByText('Privacy requests', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Review terms' }).click();
  await page.getByRole('button', { name: 'Continue without accepting' }).click();
  await expect(lemon).toBeVisible();
  await visit('Settings');
  await page.getByRole('button', { name: 'Back to tasting' }).click();
  await expect(notes).toHaveValue('Honey after the first infusion');
  await expect(page.getByLabel('Tea name')).toHaveValue(name);
  await expect(page.getByLabel('Tea type').locator('option:checked')).toHaveText('Oolong');
  await expect(page.getByLabel('Temperature (°C)')).toHaveValue('82');
  const save = page.getByRole('button', { name: 'Save tasting' });
  await save.click();
  await expect(page.getByRole('heading', { name: 'Review terms' })).toHaveCount(1);
  expect(agreements).toEqual([]);
  expect(await snapshot()).toBe(original);
  await approve(page);
  await expect(lemon).toBeVisible();
  await expect(page.getByLabel('Tea type').locator('option:checked')).toHaveText('Oolong');
  await expect(save).toBeEnabled();
  expect(agreements).toHaveLength(1);
  expect(agreements[0]).toMatchObject({ accepted: true, version: '1.0.0', locale: 'en' });
  expect(await snapshot()).toBe(original);
  expect(writes).toBe(0);
  await save.click();
  await expect(page).toHaveURL(/saved=/);
  expect(writes).toBe(1);
});
