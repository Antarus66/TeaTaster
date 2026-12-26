const { test, expect } = require('@playwright/test');
const { fixture, write } = require('#browser/shared/fixture.js');
const { login } = require('#browser/shared/login.js');

test.skip(!process.env.MOCK_OAUTH);

function privateResponse(response, status) {
  expect(response.status()).toBe(status);
  const directives = response.headers()['cache-control'].split(/, */);
  expect(directives).toEqual(expect.arrayContaining(['private', 'no-store']));
  expect(directives).not.toContain('public');
}

test('gateway separates private responses across sign-out and a different member', async ({
  page,
}) => {
  const { id, name } = await fixture(page);
  const path = '/api/v1/tastings/' + id + '/';

  for (const url of [
    path,
    '/api/v1/session/',
    '/api/v1/teas/',
    '/api/v1/tastings/',
    '/api/v1/trash/',
  ]) {
    privateResponse(await page.request.get(url), 200);
  }

  const csrf = (await (await page.request.get('/api/v1/session/')).json()).csrf;
  const grant = await page.request.get(path + 'share/');
  privateResponse(grant, 200);
  expect(grant.headers().etag).toMatch(/^"[^"]+"$/);
  const issued = await page.request.post(path + 'share/', {
    headers: { 'X-CSRFToken': csrf, 'If-Match': grant.headers().etag },
    data: {},
  });
  privateResponse(issued, 200);
  expect(issued.headers().etag).toMatch(/^"[^"]+"$/);
  expect(issued.headers().etag).not.toBe(grant.headers().etag);
  const token = (await issued.json()).path.split('/').pop();
  privateResponse(await page.request.get('/api/v1/public/tastings/' + token + '/'), 200);
  const asset = await page.request.get('/static/admin/css/base.css');
  expect(asset.status()).toBe(200);
  expect(asset.headers()['cache-control'] || '').not.toContain('private');
  await write(page, 'logout/');
  privateResponse(await page.request.get(path), 403);
  await page.unroute('**/accounts/*/login/');
  await page.goto('/');
  await login(page, 'google');
  privateResponse(await page.request.get(path), 404);
  await page.goto('/collection');
  await expect(page.getByText('Add a tea')).toBeVisible();
  await expect(page.getByText(name)).toHaveCount(0);
});

test('Save offers later teas after a throttled page is retried', async ({ page }) => {
  await page.goto('/new-degustation');
  await login(page);
  const tea = { name: 'Later', type: 1, archived_at: null, id: 501, type_name: 'Green' };
  let fail = true;
  await page.route('**/api/v1/teas/**', (route) => {
    if (!route.request().url().includes('cursor=')) {
      return route.fulfill({ json: { results: [{ ...tea, name: 'First', id: 1 }], next: 'more' } });
    }

    if (fail) return route.fulfill({ status: 429, json: {} });

    return route.fulfill({ json: { results: [tea], next: null } });
  });
  await page.reload();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const retry = page.getByRole('button', { name: 'Retry', exact: true });
  await expect(retry).toBeVisible();
  fail = false;
  await retry.click();
  await page.locator('#tea-choice').selectOption('501');
  await expect(page.locator('#tea-choice')).toHaveValue('501');
});

test('a failed purge and failed reload require a fresh confirmation', async ({ page }) => {
  await fixture(page);
  const rows = Array.from({ length: 201 }, (_, i) => ({
    id: i + 1,
    entry_version: '0475fcfa-89c8-44ae-aca4-' + String(i + 1).padStart(12, '0'),
    tracking: false,
    tea: { id: i + 1, type: 1, type_name: 'Green', archived_at: null, name: 'Row ' + (i + 1) },
    started_at: '2026-01-01T10:00:00Z',
  }));
  const batches = [];
  let unavailable = false;
  await page.route('**/api/v1/trash/**', async (route) => {
    const req = route.request();

    if (req.method() === 'POST') {
      const { ids, entry_versions } = req.postDataJSON();
      expect(entry_versions).toEqual(
        Object.fromEntries(ids.map((id) => [id, rows[id - 1].entry_version])),
      );
      batches.push(ids);

      if (batches.length === 2) {
        unavailable = true;
        return route.abort();
      }

      return route.fulfill({ status: 204 });
    }

    if (unavailable) return route.fulfill({ status: 503 });

    const start = Number(new URL(req.url()).searchParams.get('cursor'));
    const items = batches.length ? rows.slice(200) : rows;

    return route.fulfill({
      json: {
        results: items.slice(start, start + 100),
        next: start + 100 < items.length ? String(start + 100) : null,
      },
    });
  });
  await page.goto('/trash');
  await page.getByText('Empty trash', { exact: true }).click();
  await page.getByText('Delete permanently').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByText('Empty trash', { exact: true })).toHaveCount(0);
  expect(batches.flat()).toEqual(rows.slice(0, 200).map((r) => r.id));
  unavailable = false;
  await page.getByRole('button', { name: 'Retry' }).click();
  await page.getByText('Empty trash', { exact: true }).click();
  expect(batches).toHaveLength(2);
  await page.getByText('Delete permanently').click();
  await expect(page.getByText('Trash is empty.')).toBeVisible();
  expect(batches[2]).toEqual([201]);
});
