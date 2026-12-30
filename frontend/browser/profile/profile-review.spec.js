const { enableStyles } = require('#browser/profile/styleFlag.js');
const { pattern, endpoint } = require('#browser/shared/api/protocol.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, write, issue, move } = require('#browser/shared/fixture.js');
const { enabled, grant, revoke } = require('#browser/profile/premium.js');
const { randomUUID } = require('node:crypto');

test.skip(!process.env.MOCK_OAUTH);
test.afterEach(revoke);
const editionKey = enabled ? 'lotus' : 'citrus';

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

const tab = (page, name) => page.getByRole('tab', { name, exact: true });

async function record(page) {
  const { get, id, wheel } = await fixture(page, 'github', true, editionKey, grant);
  const { tea, groups } = await get('tastings/' + id + '/');
  const [lemon] = groups[0].picks;
  const result = await write(page, 'tastings/', {
    tea: tea.id,
    wheel: wheel.id,
    draft_id: randomUUID(),
    started_at: new Date().toISOString(),
    tracking: true,
    notes: 'First impressions',
    rating: 4,
    groups: [
      { number: 1, picks: [lemon], intensities: { [lemon]: 4 }, temperature: 80 },
      { number: 3, picks: groups[1].picks, seconds: 25 },
      { number: 20, picks: [lemon], intensities: { [lemon]: 2 }, temperature: 95 },
    ],
  });
  const path = 'tastings/' + result.id + '/';

  return { path, read: () => get(path), tea };
}

test('saved review uses its own wheel, reads overlapping Lemon points and restores the last row', async ({
  page,
}) => {
  await enableStyles(page);
  const { path, read } = await record(page);
  const before = await read();
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  const original = await draft();
  const lookups = [];
  await page.route(pattern('wheels/current/'), (route) => {
    lookups.push(route.request().url());
    return route.abort();
  });
  await page.goto('/' + path.slice(0, -1));
  const strength = page.locator('.tray [data-intensity]');
  await expect(strength).toHaveText(['4', '2']);
  await page.getByRole('button', { name: /^Infusion 3\b/ }).click();
  await tab(page, 'Taste profile').click();
  const table = page.getByRole('table');
  await expect(
    page
      .getByRole('group', { name: 'Infusion levels', exact: true })
      .getByRole('button', { name: 'All', exact: true }),
  ).toBeDisabled();
  await expect(page.locator("[data-ready='2d']")).toHaveAttribute('data-points', '4');

  if (enabled) {
    await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-surface', 'veined-paper');
  }

  await table.getByRole('button', { name: 'Lemon', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('1, 3, 20');
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(0);
  expect(before.wheel.edition.key).toBe(editionKey);
  await expect(
    page.locator('[data-ready="2d"] svg[data-artwork=' + editionKey + ']'),
  ).toBeAttached();
  await expect(page.getByRole('status')).toContainText('1, 3, 20');
  await table.getByRole('button', { name: /^Lemon · Infusion 1 · Intensity 4 of 5/ }).click();
  await expect(page.getByRole('status')).toContainText('Leading note');
  await table.getByRole('button', { name: /^Lemon · Infusion 3 · Intensity unset/ }).click();
  await expect(page.getByRole('status')).toContainText('shown at 4 of 5');
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.locator('table td [aria-pressed=true]')).toHaveAttribute(
    'aria-label',
    /Infusion 3.*unset/,
  );
  await page.locator('[data-level="20"]').click();
  await tab(page, 'Infusions').click();
  await expect(page.locator('[data-reveal=true]')).toContainText('95 °C');
  await expect(page.getByRole('slider')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Edit metadata' })).toHaveCount(0);
  await tab(page, 'Full wheel').click();
  const selected = page.locator('.tray [aria-pressed=true]');
  await expect(selected).toContainText('Infusion 20');
  await expect(selected).toBeInViewport();
  await expect(strength).toHaveText(['4', '2']);
  await tab(page, 'Taste profile').click();
  await page
    .getByRole('button', { name: 'All', exact: true })
    .and(page.locator('[aria-pressed]'))
    .click();
  await tab(page, 'Full wheel').click();
  await expect(selected).toHaveText('All infusions');
  expect(await draft()).toBe(original);
  expect(await read()).toEqual(before);
  expect(lookups).toEqual([]);
});

test('missing historical wheel can retry without losing details, readings or archived restrictions', async ({
  page,
}) => {
  const { path, read, tea } = await record(page);
  await write(page, 'teas/' + tea.id + '/', { archive: true }, 'PATCH');
  const before = await read();
  const detail = pattern(path);
  // Use broken identity to reach the domain fallback. Strict validation rejects a null root
  // before the rest of the response can be displayed.
  const root = before.wheel.root;
  const unusable = { ...root, children: [...root.children, root.children[0]] };
  await page.route(detail, async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    const data = body.data;
    data.wheel.root = unusable;
    await route.fulfill({ response, body: JSON.stringify(body) });
  });
  await page.goto('/' + path.slice(0, -1));
  await expect(page.getByText('First impressions')).toBeVisible();
  await expect(page.getByText('95 °C')).toBeVisible();
  await expect(page.getByRole('tab')).toHaveCount(0);
  await page.unroute(detail);
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(tab(page, 'Taste profile')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Taste again' })).toHaveCount(0);
  await tab(page, 'Taste evolution 3D').click();
  await page.locator('[data-level="3"]').click();
  await tab(page, 'Full wheel').click();
  await page.getByRole('button', { name: 'Edit metadata' }).click();
  await page.getByRole('textbox', { name: 'Notes' }).fill('After a second taste');
  await page.getByRole('button', { name: 'Apply corrections' }).click();
  await expect(page.getByText('After a second taste')).toBeVisible();
  await expect(page.locator('.tray [aria-pressed=true]')).toContainText('Infusion 3');
  await tab(page, 'Taste profile').click();
  await page.getByRole('table').getByRole('button', { name: 'Infusion 3', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('25 s');
  expect((await read()).groups).toEqual(before.groups);
});

for (const signedIn of [false, true]) {
  test(
    'public profile access is permanently revoked on trash without private access · ' +
      (signedIn ? 'member' : 'anonymous'),
    async ({ page, newPage }) => {
      const { path, read, tea } = await record(page);
      const before = await read();
      const share = await issue(page, path);
      const url = new URL(share.path, page.url()).href;
      const visitor = signedIn
        ? await page.context().newPage()
        : await newPage({
            hasTouch: true,
            viewport: { width: 390, height: 844 },
            reducedMotion: 'reduce',
          });
      const calls = [];
      visitor.on('request', (request) => {
        if (request.url().includes('/api/')) calls.push(new URL(request.url()).pathname);
      });
      await visitor.addInitScript(() => {
        window.drafts = [];

        for (const name of ['getItem', 'setItem', 'removeItem']) {
          const original = Storage.prototype[name];
          Storage.prototype[name] = function (key, ...args) {
            if (key === 'tea.drafts') window.drafts.push(name);

            return original.call(this, key, ...args);
          };
        }
      });
      try {
        await visitor.goto(url);
        await expect(visitor.locator('[data-aroma-wheel]')).toBeVisible();
        await expect(visitor.locator('header a, .workspace footer')).toHaveCount(0);
        await expect(
          visitor.getByRole('button', {
            name: /Sign in|Privacy|Edit metadata|Move to trash|Taste again/,
          }),
        ).toHaveCount(0);

        if (!signedIn) {
          await visitor.getByLabel('Switch language').tap();
          await visitor.getByRole('menuitem', { name: 'Українська' }).tap();
          await tab(visitor, 'Профіль смаку').tap();
          await visitor
            .getByRole('table')
            .getByRole('button', { name: 'Пролив 20', exact: true })
            .tap();
          await tab(visitor, 'Повне коло').tap();
          await expect(visitor.locator('.tray button[aria-pressed=true]')).toContainText(
            'Пролив 20',
          );
          await expect(visitor.locator('.tray button[aria-pressed=true]')).toBeInViewport();
        } else {
          await tab(visitor, 'Taste profile').click();
        }

        await tab(visitor, signedIn ? 'Taste evolution 3D' : 'Розвиток смаку 3D').click();
        await expect(visitor.locator('[data-ready="3d"]')).toHaveAttribute('data-labels', /^[1-9]/);

        if (enabled) {
          await expect(visitor.locator('[data-ready="3d"]')).toHaveAttribute(
            'data-surface',
            'veined-paper',
          );
        }

        await expect(
          visitor.getByRole('button', { name: /^(Play|Pause|Пуск|Пауза)$/ }),
        ).toHaveCount(0);
        const first = visitor.getByRole('table').getByRole('button', {
          name: signedIn ? 'Infusion 1' : 'Пролив 1',
          exact: true,
        });
        await first.click();
        await expect(first).toHaveAttribute('aria-pressed', 'true');
        await move(page, path, 'trashed');
        await visitor.evaluate(() => window.dispatchEvent(new Event('focus')));
        await expect(
          visitor.getByText(signedIn ? 'Unavailable' : 'Недоступно', { exact: true }),
        ).toBeVisible();
        await expect(
          visitor.locator('canvas, [data-level], output, [role=tab], table, [data-aroma-wheel]'),
        ).toHaveCount(0);
        await expect(visitor.getByText(tea.name)).toHaveCount(0);
        await move(page, path, 'active');
        await Promise.all([
          visitor.waitForResponse(
            (r) => r.url().includes('/public/tastings/') && r.status() === 404,
          ),
          visitor.evaluate(() => window.dispatchEvent(new Event('pageshow'))),
        ]);
        await expect(visitor.getByText(signedIn ? 'Unavailable' : 'Недоступно')).toBeVisible();
        const replacement = await issue(page, path);
        expect(replacement.path).not.toBe(share.path);
        await visitor.goto(new URL(replacement.path, page.url()).href);
        await expect(visitor.getByRole('tab', { selected: true })).toHaveText(
          signedIn ? 'Full wheel' : 'Повне коло',
        );
        await expect(visitor.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
        expect(await visitor.evaluate(() => window.drafts)).toEqual([]);
        expect(calls.length).toBeGreaterThanOrEqual(3);
        expect(calls.every((path) => path.startsWith(endpoint('public/tastings/')))).toBe(true);
        expect((await read()).groups).toEqual(before.groups);
      } finally {
        await visitor.close();
      }
    },
  );
}
