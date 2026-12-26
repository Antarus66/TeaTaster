// Copied into the isolated browser suite only after the web image is built.
const { writeFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const { test, expect } = require('@playwright/test');
const { login } = require('#browser/shared/login.js');
const { filter } = require('#browser/history/filters.js');

const vendor = 'application/vnd.tea-taster+json';
const timeline = '/api/v2/tastings/';

async function seed(page) {
  const read = async (path) => {
    const response = await page.request.get('/api/v2/' + path);
    expect(response.status()).toBe(200);
    return response.json();
  };
  const session = await read('session/');
  const wheel = await read('wheels/current/');
  const [type] = await read('tea-types/');
  const leaves = (item) => (item.children?.length ? item.children.flatMap(leaves) : [item]);
  const pick = leaves(wheel.root).find((item) => item.en === 'Lemon');
  expect(session.user).toBeTruthy();

  for (let index = 0; index < 21; index++) {
    const response = await page.request.post(timeline, {
      headers: { 'X-CSRFToken': session.csrf },
      data: {
        inline: { type: type.id, name: 'Relocation ' + index },
        wheel: wheel.id,
        draft_id: randomUUID(),
        started_at: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
        rating: 2,
        tracking: true,
        groups: [{ number: 1, picks: [pick.id], temperature: 82 }],
      },
    });
    expect(response.status()).toBe(201);
  }
}

async function observed(page, matches, trigger) {
  const pending = page.waitForResponse((response) =>
    matches(new URL(response.url()), response.request().method()),
  );
  await trigger();
  const response = await pending;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type'].split(';')[0]).toBe(vendor);
  return response;
}

async function openSecondPage(page) {
  await page.goto('/');
  const first = await observed(
    page,
    (url, method) =>
      method === 'GET' &&
      url.pathname === timeline &&
      url.searchParams.get('name') === 'Relocation',
    () => filter(page, 'name', 'Relocation'),
  );
  const next = (await first.json())._links.next.href;
  expect(first.headers().link).toBe('<' + next + '>; rel="next"');
  const second = await observed(
    page,
    (url, method) =>
      method === 'GET' && url.pathname === timeline && url.searchParams.get('page') === '2',
    () => page.getByRole('button', { name: 'Next', exact: true }).click(),
  );
  const actual = new URL(second.url());
  expect(actual.pathname + actual.search).toBe(next);
  const { data, _items } = await second.json();
  expect(data.results).toHaveLength(1);
  const row = data.results[0];
  expect(row.tea.name).toBe('Relocation 0');
  const detail = await observed(
    page,
    (url, method) => method === 'GET' && url.pathname === _items[row.id]._links.review.href,
    () => page.getByRole('link', { name: row.tea.name, exact: true }).click(),
  );
  return { next, detail };
}

async function correct(page, detail, phase, rating) {
  const body = await detail.json();
  const action = body._actions['edit-metadata'];
  const id = body.data.id;
  const target = phase === 'original' ? timeline + id + '/' : '/api/v2/corrections/' + id + '/';
  expect(body._links.self.href).toBe(timeline + id + '/');
  expect(action).toMatchObject({ href: target, method: 'PATCH', validator: 'self' });
  const edit = page.getByRole('button', { name: 'Edit metadata' });
  await edit.click();
  await page.getByRole('combobox', { name: 'Rating' }).selectOption(String(rating));
  const response = await observed(
    page,
    (_, method) => method === 'PATCH',
    () => page.getByText('Apply corrections').click(),
  );
  const request = response.request();
  expect(new URL(request.url()).pathname).toBe(action.href);
  expect(await request.headerValue('if-match')).toBe(detail.headers().etag);
  expect(request.postDataJSON().rating).toBe(rating);
  const result = await response.json();

  if (phase === 'malformed') {
    expect(result.data.rating).toBe(rating);
    expect(result.data).not.toHaveProperty('saved_at');
    await expect(page.getByText('Unexpected server response')).toBeVisible();
    await expect(page.getByRole('dialog')).toBeVisible();
    const stored = await page.request.get(body._links.self.href, { headers: { Accept: vendor } });
    expect(stored.status()).toBe(200);
    const canonical = await stored.json();
    expect(canonical.data.saved_at).toBeTruthy();
    expect({ ...result.data, saved_at: canonical.data.saved_at }).toEqual(canonical.data);
    expect(result._actions).toEqual(canonical._actions);
    expect(result._links).toEqual(canonical._links);
    return;
  }

  expect(result.data.rating).toBe(rating);
  await expect(edit).toBeVisible();
  await expect(page.getByRole('img', { name: 'Rating ' + rating, exact: false })).toBeVisible();
}

test('one strict build follows only the offered correction and continuation', async ({ page }) => {
  test.setTimeout(120000);
  const calls = [];
  page.on('request', (request) => {
    const url = new URL(request.url());

    if (url.pathname.startsWith('/api/')) {
      calls.push({ method: request.method(), path: url.pathname });
    }
  });
  await page.goto('/');
  await login(page);
  await seed(page);
  const continuations = [];
  const builds = new Set();
  const trace = [];

  for (const [phase, rating] of [
    ['original', 3],
    ['moved', 4],
    ['missing', 0],
    ['malformed', 5],
  ]) {
    const before = calls.length;
    writeFileSync('../scenario/phase', phase);
    const { next, detail } = await openSecondPage(page);
    continuations.push(next);
    builds.add(await page.evaluate(() => window.__NEXT_DATA__.buildId));

    if (phase === 'missing') {
      expect((await detail.json())._actions).not.toHaveProperty('edit-metadata');
      await expect(page.getByText('Unexpected server response')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Edit metadata' })).toHaveCount(0);
    } else {
      await correct(page, detail, phase, rating);
    }

    const requests = calls.slice(before);
    const writes = requests.filter((request) => request.method !== 'GET');
    expect(writes).toHaveLength(phase === 'missing' ? 0 : 1);
    if (phase === 'malformed') expect(requests.at(-1)).toEqual(writes[0]);
    trace.push({ phase, next, requests: requests.length, writes });
  }

  expect(continuations[1]).not.toBe(continuations[0]);
  expect(builds.size).toBe(1);
  expect([...builds][0]).toBeTruthy();
  const legacy = calls.filter((request) => request.path.startsWith('/api/v1/'));
  expect(legacy).toEqual([]);
  expect(calls.filter((request) => request.method === 'PATCH')).toHaveLength(3);
  console.log(JSON.stringify({ builds: [...builds], trace, legacy: legacy.length }));
});
