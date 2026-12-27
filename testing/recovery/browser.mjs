import { createRequire } from 'node:module';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';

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

// Only the three explicit button clicks can reach the real save endpoint.
// Drop responses after commit, keeping the real requests and receipts in memory.
export async function track(page, origin, initial) {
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
    assert.ok(!unexpected && !next);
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
