import { createRequire } from 'node:module';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { exactDraft } from './lifecycle.mjs';

const require = createRequire(new URL('../../frontend/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
const { login } = require('#browser/shared/login.js');

const media = { v1: 'application/json', v2: 'application/vnd.tea-taster+json' };
const retry = (page) => page.getByText('Retry save', { exact: true });
const slots = (page) => page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots);

export const launch = () => chromium.launch({ channel: process.env.CHANNEL });

async function dataOf(response, version, status) {
  assert.equal(response.status(), status);
  assert.equal(response.headers()['content-type'].split(';')[0], media[version]);
  const body = await response.json();
  return version === 'v2' ? body.data : body;
}

async function member(page, version) {
  const response = await page.request.get('/api/' + version + '/session/', {
    headers: { Accept: media[version] },
    maxRedirects: 0,
  });
  const session = await dataOf(response, version, 200);
  assert.ok(session.user?.id);
  return session.user.id;
}

export async function begin(page, version) {
  await page.goto('/new-degustation');
  await login(page);
  const owner = await member(page, version);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.getByText('New tea').click();
  await page.getByLabel('Tea name').fill('Recovery ' + randomUUID());
  await page.getByLabel('Tea type').selectOption({ label: 'Oolong' });
  await page.getByLabel('Notes').fill('Honey');

  return owner;
}

// Only explicit button clicks can reach the real save endpoint.
// Drop responses after commit, keeping the real requests and receipts in memory.
export async function track(page, origin, initial, { registration = false } = {}) {
  let version = initial;
  let next;
  let unexpected = false;
  const saves = [];

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const prefix = '/api/' + version + '/';

    if (
      url.origin === origin &&
      url.pathname.startsWith(prefix) &&
      (version === 'v1' || request.headers().accept === media.v2)
    ) {
      if (request.method() === 'GET') return route.continue();

      // Only the first new member must accept terms before making a save.
      if (
        registration &&
        version === 'v2' &&
        request.method() === 'POST' &&
        url.pathname === '/api/v2/account/terms/'
      ) {
        registration = false;
        return route.continue();
      }

      if (next && request.method() === 'POST' && url.pathname === prefix + 'tastings/') {
        const { deliver, status } = next;
        next = undefined;

        try {
          const response = await route.fetch({ maxRedirects: 0 });
          const receipt = await dataOf(response, version, status);
          saves.push({ body: request.postData(), receipt });

          return deliver ? route.fulfill({ response }) : route.abort();
        } catch {
          unexpected = true;
          return route.abort();
        }
      }
    }

    unexpected = true;
    return route.abort();
  });

  function verify(count) {
    assert.ok(!unexpected && !next && !registration);
    assert.equal(saves.length, count);
  }

  async function submit(count, deliver = false) {
    verify(count - 1);
    next = { deliver, status: count === 1 ? 201 : 200 };
    const button = count === 1 ? page.getByText('Save tasting', { exact: true }) : retry(page);
    await button.click();

    if (deliver) {
      await expect(page).toHaveURL(/saved=/);
    } else {
      await expect(page.getByText(/Save not confirmed/)).toBeVisible();
    }

    verify(count);
    assert.deepEqual(saves[count - 1], saves[0]);
    const { body, receipt } = saves[0];
    assert.ok(Number.isSafeInteger(receipt.id) && receipt.id > 0);
    assert.equal(receipt.draft_id, JSON.parse(body).draft_id);

    if (deliver) {
      assert.equal(new URL(page.url()).searchParams.get('saved'), String(receipt.id));
      assert.equal(Object.values(await slots(page)).flat().length, 0);
    }
    return receipt;
  }

  async function pending(owner, count) {
    await expect(retry(page)).toBeVisible();
    await expect(page.getByLabel('Tea name')).toBeDisabled();
    await expect(page.getByLabel('Notes')).toHaveValue('Honey');
    assert.equal(await member(page, version), owner);
    const records = Object.values(await slots(page)).flat();
    assert.equal(records.length, 1);
    const draft = records[0];
    assert.equal(draft.owner, owner);
    assert.equal(draft.id, saves[0].receipt.draft_id);
    assert.equal(JSON.stringify(draft.pending), saves[0].body);
    verify(count);
    return draft;
  }

  return {
    submit,
    pending,
    verify,
    select: (mode) => {
      version = mode;
    },
  };
}

// Hold one retry between the v1 session check and the write. A second tab
// starts its retry only after cutover, so even session discovery must fail.
export async function staleTab(browser, origin, source, draft, inFlight = false) {
  const page = await browser.newPage({
    baseURL: origin,
    storageState: await source.context().storageState(),
  });
  await page.goto('/new-degustation');
  await expect(retry(page)).toBeVisible();
  assert.equal(await page.locator('html').getAttribute('data-tea-api'), 'v1');
  const requests = [];
  const release = Promise.withResolvers();
  let held = false;
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    requests.push([req.method(), url.pathname]);
    if (url.origin !== origin) return route.abort();
    if (req.method() === 'GET') return route.continue();
    if (
      !inFlight ||
      held ||
      req.method() !== 'POST' ||
      url.pathname !== '/api/v1/tastings/' ||
      req.postData() !== JSON.stringify(draft.pending)
    )
      return route.abort();
    held = true;
    await release.promise;
    return route.continue();
  });
  if (inFlight) {
    await retry(page).click();
    await expect.poll(() => held).toBe(true);
  }
  return async () => {
    const denial = page.waitForResponse(inFlight ? '**/api/v1/tastings/' : '**/api/v1/session/');
    if (inFlight) release.resolve();
    else await retry(page).click();
    const response = await denial;
    assert.equal(response.status(), 404);
    assert.equal(response.headers().location, undefined);
    assert.deepEqual(await response.json(), {});
    await expect(page.getByText(/Save not confirmed/)).toBeVisible();
    const expected = [['GET', '/api/v1/session/']];
    if (inFlight) expected.push(['POST', '/api/v1/tastings/']);
    assert.deepEqual(requests, expected);
    assert.deepEqual((await slots(page))[draft.owner], [draft]);
    requests.length = 0;
    await page.reload();
    await expect(retry(page)).toBeVisible();
    assert.equal(await member(page, 'v2'), draft.owner);
    assert.deepEqual((await slots(page))[draft.owner], [draft]);
    assert.ok(
      requests.length &&
        requests.every(([method, path]) => method === 'GET' && path.startsWith('/api/v2/')),
    );
    await page.close();
  };
}

// Simulate a stale tab with a real second provider session. Clone the browser
// state in memory so the primary tab keeps its original cookies throughout.
export async function guardOwner(browser, origin, page, version, draft) {
  const other = await browser.newPage({ baseURL: origin });
  const stale = await browser.newPage({
    baseURL: origin,
    storageState: await page.context().storageState(),
  });

  try {
    const observations = await track(stale, origin, version);
    await stale.goto('/new-degustation');
    await expect(retry(stale)).toBeVisible();
    await other.goto('/');
    await login(other, 'google');
    const changed = await member(other, version);
    assert.notEqual(changed, draft.owner);
    await stale.context().addCookies(await other.context().cookies(origin));
    assert.equal(await member(stale, version), changed);
    const refresh = stale.waitForResponse('**/api/' + version + '/session/');
    await retry(stale).click();
    assert.equal((await dataOf(await refresh, version, 200)).user.id, changed);
    await expect(retry(stale)).toHaveCount(0);
    await expect(stale.getByLabel('Lemon', { exact: true })).toBeVisible();
    assert.deepEqual((await slots(stale))[draft.owner], [draft]);
    observations.verify(0);
  } finally {
    await stale.close();
    await other.close();
  }
}

export async function unsavedWork(browser, origin) {
  const page = await browser.newPage({ baseURL: origin });
  const audit = await track(page, origin, 'v2');
  const owner = await begin(page, 'v2');
  await expect.poll(async () => (await slots(page))[owner][0].notes).toBe('Honey');
  const [draft] = (await slots(page))[owner];

  async function verify(version) {
    await expect(page.getByLabel('Tea name')).toHaveValue(draft.inline.name);
    await expect(page.getByLabel('Notes')).toBeEditable();
    assert.equal(await member(page, version), owner);
    exactDraft(Object.values(await slots(page)).flat(), draft);
    audit.verify(0);
  }

  await verify('v2');
  return {
    page,
    select: audit.select,
    verify,
    async save() {
      const receipt = await audit.submit(1, true);
      assert.equal(receipt.draft_id, draft.id);
    },
  };
}

export async function reviewPurge(ownerPage, expected, interrupt) {
  const bin = await ownerPage.context().newPage();
  const origin = new URL(ownerPage.url()).origin;
  let approved = false;
  let unexpected = false;
  let attempts = 0;
  try {
    await bin.route('**/api/**', async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin === origin && req.headers().accept === media.v2) {
        if (req.method() === 'GET' && url.pathname.startsWith('/api/v2/')) return route.continue();
        if (approved && req.method() === 'POST' && url.pathname === '/api/v2/trash/purges/') {
          approved = false;
          attempts++;
          try {
            assert.deepEqual(req.postDataJSON(), expected);
            if (interrupt) return route.abort();
            const response = await route.fetch({ maxRedirects: 0 });
            assert.equal(response.status(), 204);
            return route.fulfill({ response });
          } catch {
            unexpected = true;
            return route.abort();
          }
        }
      }
      unexpected = true;
      return route.abort();
    });
    await bin.goto('/trash');
    const empty = bin.getByText('Empty trash', { exact: true });
    const remove = bin.getByText('Delete permanently', { exact: true });
    await expect(empty).toBeVisible();
    await expect(remove).toHaveCount(0);
    await empty.click();
    await expect(remove).toBeVisible();
    assert.ok(!unexpected && attempts === 0);
    approved = true;
    const refreshed = interrupt ? bin.waitForResponse('**/api/v2/trash/') : undefined;
    await remove.click();
    if (interrupt) {
      assert.equal((await refreshed).status(), 200);
      await expect(bin.getByRole('alert')).toBeVisible();
      await expect(empty).toBeVisible();
      await expect(remove).toHaveCount(0);
    } else {
      await expect(bin.getByText('Trash is empty.')).toBeVisible();
    }
    assert.ok(!unexpected && attempts === 1 && !approved);
  } finally {
    await bin.close();
  }
}
