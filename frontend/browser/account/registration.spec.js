const { pattern, endpoint, vendor } = require('#browser/shared/api/protocol.js');
const { respond, reject, terms } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session } = require('#browser/shared/contracts.js');

test('stale registration requires fresh consent and cancellation keeps the guest tasting', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const draft = () => page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest[0]);
  await expect.poll(async () => Object.keys((await draft()).picks).length).toBe(1);
  const original = await draft();
  let active = true;
  let submissions = 0;
  let reviews = 0;

  await page.route(pattern('session/'), async (route) => {
    if (!active) return route.fallback();

    if (route.request().method() === 'DELETE') {
      expect(route.request().headers()['x-csrftoken']).toBeTruthy();
      active = false;
      return route.fulfill({ status: 204 });
    }

    const response = await route.fetch();
    const { data, _links } = await response.json();
    return route.fulfill({
      response,
      contentType: vendor,
      json: {
        data,
        _links: { ..._links, terms: { href: endpoint('account/terms/') } },
        _actions: {
          'sign-out': {
            href: endpoint('session/'),
            method: 'DELETE',
            input: 'sign-out',
            type: 'none',
            requires: ['csrf'],
            values: {},
          },
        },
      },
    });
  });
  await page.route(pattern('account/terms/'), (route) => {
    if (route.request().method() === 'POST') {
      submissions++;
      return reject(route, 409);
    }

    reviews++;

    if (reviews === 1) return reject(route, 503);

    return respond(route, terms('registration'));
  });
  await page.reload();
  const card = page.getByRole('main');
  await card.getByRole('button', { name: 'Retry' }).click();
  const create = card.getByRole('button', { name: 'Create account' });
  await expect(create).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toHaveCount(0);
  const link = card.getByRole('link', { name: 'Terms of use' });
  await link.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
  const check = card.getByRole('checkbox');
  await expect(check).not.toBeChecked();
  await check.check();
  await create.click();
  await expect(card.getByRole('alert')).toContainText('The terms changed');
  await expect(check).not.toBeChecked();
  await expect(create).toBeDisabled();
  await card.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
  expect((await draft()).id).toBe(original.id);
  expect((await draft()).picks).toEqual(original.picks);
  expect(submissions).toBe(1);
  expect(reviews).toBeGreaterThanOrEqual(3);
  expect(active).toBe(false);
});

for (const state of ['required', 'notice']) {
  test(state + ' terms preserve member access without an implicit agreement', async ({ page }) => {
    const calls = [];
    let dismissed = false;
    await page.route(pattern('account/terms/dismissals/'), (route) => {
      expect(route.request().method()).toBe('POST');
      expect(route.request().postDataJSON()).toEqual({ version: '1.0.0' });
      expect(route.request().headers()['x-csrftoken']).toBeTruthy();
      dismissed = true;
      return route.fulfill({ status: 204 });
    });
    await page.route(pattern('session/'), (route) => respond(route, session('Owner')));
    await page.route(pattern('account/terms/'), (route) => {
      calls.push(route.request().method());
      const data = terms(dismissed ? 'dismissed' : state);

      if (state === 'notice') {
        data.receipt = { ...terms('current').receipt, version: '0.9.0' };
      }

      return respond(route, data);
    });
    await page.goto('/new-degustation');
    const card = page.getByRole('main');

    if (state === 'required') {
      await expect(card.getByRole('link')).toHaveText([
        'Operator',
        'Privacy',
        'Terms of use',
        'Cookies',
      ]);
      await expect(card.locator('[data-landscape="terraces"]')).toHaveCount(1);

      await expect(card.getByRole('heading', { name: 'Review terms' })).toBeVisible();
      await expect(card.getByRole('button', { name: 'Accept terms' })).toBeDisabled();
      await card.getByRole('button', { name: 'Continue without accepting' }).click();
    } else {
      const note = page.getByRole('status').filter({ hasText: 'Terms updated' });
      await expect(note).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Review terms' })).toHaveCount(0);
      await expect(note.getByRole('checkbox')).toHaveCount(0);
      await page.getByLabel('Lemon', { exact: true }).press('Enter');
      const read = note.getByRole('link', { name: 'Read terms' });
      await read.click();
      await expect(page.getByRole('dialog')).toContainText('v1.0.0');
      await page.keyboard.press('Escape');
      await expect(read).toBeFocused();
      expect(dismissed).toBe(false);
      await note.getByRole('button', { name: 'Dismiss terms update' }).click();
      await expect(note).toHaveCount(0);
      expect(dismissed).toBe(true);
      await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
      const checked = page.waitForResponse(pattern('account/terms/'));
      await page.reload();
      await checked;
      await expect(page.getByRole('button', { name: 'Remove Lemon' })).toBeVisible();
      await expect(note).toHaveCount(0);
    }

    await expect(page.getByText('Review terms', { exact: true })).toHaveCount(0);
    const refreshed = page.waitForResponse(pattern('account/terms/'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await refreshed;
    await expect(page.getByLabel('Track infusions')).toBeVisible();
    await expect(page.getByText('Review terms', { exact: true })).toHaveCount(0);
    await page.getByLabel('Profile menu').click();
    await expect(page.getByText('Sign out', { exact: true })).toBeVisible();
    expect(calls).toContain('GET');
    expect(calls).not.toContain('POST');
  });
}

test('a document mismatch cannot authorize a decision and explicit retry restores unchecked review', async ({
  page,
}) => {
  let mismatched = true;
  const methods = [];
  await page.route(pattern('session/'), (route) => respond(route, session('Owner')));
  await page.route(pattern('account/terms/'), (route) => {
    methods.push(route.request().method());
    const review = terms('required');

    if (mismatched) review.documents[0].digest = '0'.repeat(64);

    return respond(route, review);
  });
  await page.goto('/new-degustation');
  const main = page.getByRole('main');
  await expect(main.getByRole('alert')).toContainText('verify the terms');
  await expect(main.getByRole('checkbox')).toHaveCount(0);
  await expect(main.getByRole('button', { name: 'Accept terms' })).toHaveCount(0);
  mismatched = false;
  await main.getByRole('button', { name: 'Retry' }).click();
  await expect(main.getByRole('checkbox')).not.toBeChecked();
  await expect(main.getByRole('button', { name: 'Accept terms' })).toBeDisabled();
  expect(methods.every((method) => method === 'GET')).toBe(true);
});
