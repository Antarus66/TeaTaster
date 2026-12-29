const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session, choiceId } = require('#browser/shared/contracts.js');
const { filter } = require('#browser/history/filters.js');

test('staged dates and options survive rotation, apply once and preserve criteria', async ({
  page,
}) => {
  const requests = [];
  await currentTerms(page);
  await page.route(pattern('session/'), (r) => respond(r, session('Owner')));
  await page.route(pattern('tea-types/'), (r) => respond(r, [{ id: 2, name: 'Green' }]));
  await page.route(matches('tastings/'), (r) => {
    if (r.request().method() !== 'GET') return r.fallback();

    const query = new URL(r.request().url()).searchParams;

    if (query.has('start')) {
      return respond(r, { total: 0, results: [], aromas: [], profile_faces: [] });
    }

    requests.push(query);

    return respond(r, {
      total: 22,
      results: [],
      profile_faces: [],
      aromas: [{ id: choiceId(1), en: 'Retired', ua: 'Знятий' }],
    });
  });
  await page.goto('/');
  const toggle = page.locator('.filters>button').first();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect.poll(() => requests.length).toBe(2);
  await toggle.click();
  const form = page.getByRole('form');
  await form.locator('[name=name]').fill(' Mist ');
  await form.locator('[name=aroma]').selectOption(choiceId(1));
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(form.locator('[name=name]')).toHaveValue(' Mist ');
  await form.locator('[name=type]').selectOption('2');
  await form.getByText('Apply').click();
  await expect(toggle).toBeFocused();
  await expect.poll(() => requests.length).toBe(3);
  expect(Object.fromEntries(requests[2])).toMatchObject({
    name: 'Mist',
    type: '2',
    aroma: choiceId(1),
    page: '1',
  });
  await toggle.click();
  await form.getByText('Clear', { exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('.filters .pill')).toHaveCount(3);
  await toggle.click();
  await page.mouse.click(10, 8);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await filter(page, 'rating', '3');
  await expect.poll(() => requests.length).toBe(4);
  const rating = page.getByRole('button', { name: 'Remove Rating · 3' });
  await expect(rating).toHaveAttribute('title', 'Remove Rating · 3');
  await rating.getByText('Rating · 3').click();
  await expect(toggle).toBeFocused();
  await expect.poll(() => requests.length).toBe(5);
  expect(Object.fromEntries(requests[4])).toEqual(Object.fromEntries(requests[2]));
  await expect(page.locator('.filters .pill')).toHaveCount(3);
  await page.locator('.filters>button').last().click();
  await expect(toggle).toBeFocused();
  await expect(page.locator('.filters .pill')).toHaveCount(0);
});

test('all seven criteria remain stable across locale changes and stale results', async ({
  page,
}) => {
  const requests = [];
  let release;
  const delayed = new Promise((resolve) => {
    release = resolve;
  });
  await currentTerms(page);
  await page.route(pattern('session/'), (r) => respond(r, session('Owner')));
  await page.route(pattern('tea-types/'), (r) => respond(r, [{ id: 2, name: 'Green' }]));
  await page.route(matches('tastings/'), async (r) => {
    if (r.request().method() !== 'GET') return r.fallback();

    const query = Object.fromEntries(new URL(r.request().url()).searchParams);

    if (query.start && query.start !== query.end) {
      return respond(r, { total: 0, results: [], aromas: [], profile_faces: [] });
    }

    requests.push(query);

    if (query.name === 'Old') await delayed;

    await respond(r, {
      total: query.name === 'Old' ? 0 : 22,
      results: [],
      profile_faces: [],
      aromas: [{ id: choiceId(1), en: 'Retired', ua: 'Знятий' }],
    });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  await filter(page, 'name', 'Old');
  await expect.poll(() => requests.length).toBe(2);
  const bar = page.locator('.filters');
  const toggle = bar.locator('> button').first();
  const clear = bar.locator('> button').last();
  await toggle.click();
  const form = page.getByRole('form');
  const all = {
    name: 'Mist',
    producer: 'Alpine',
    aroma: choiceId(1),
    type: '2',
    rating: '4',
    start: '2025-03-30',
    end: '2025-03-30',
  };

  for (const [name, value] of Object.entries(all)) {
    const field = form.locator('[name=' + name + ']');

    if (['rating', 'type', 'aroma'].includes(name)) {
      await field.selectOption(value);
    } else {
      await field.fill(value);
    }
  }

  const positions = await form
    .locator('input,select')
    .evaluateAll((fields) => fields.map((f) => f.getBoundingClientRect().top));
  expect(new Set(positions.slice(0, 4)).size).toBe(1);
  expect(positions[4]).toBeGreaterThan(positions[0]);
  await form.getByText('Apply').click();
  await expect(toggle).toBeFocused();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible();
  // A one-day applied interval bounds both the list and the independent month read.
  await expect.poll(() => requests.length).toBe(4);
  expect(requests[2]).toMatchObject({ ...all, page: '1' });
  expect(requests[3]).toEqual(requests[2]);
  const stale = page.waitForResponse((r) => r.url().includes('name=Old'));
  release();
  await (await stale).finished();
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await expect(bar).toContainText('Знятий');
  await expect(bar.getByRole('button', { name: 'Прибрати Оцінка · 4' })).toHaveAttribute(
    'title',
    'Прибрати Оцінка · 4',
  );
  await expect(page.locator('.actions button').last()).toBeVisible();
  expect(requests).toHaveLength(4);
  await toggle.click();
  await form.locator('[name=name]').fill('Discard');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(bar).toContainText('Mist');
  await page.setViewportSize({ width: 320, height: 568 });
  await expect(bar.locator('.pill')).toHaveCount(7);
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await expect(clear).toBeInViewport({ ratio: 1 });
  const ys = await bar
    .locator('.pill')
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().top));
  expect(new Set(ys).size).toBe(1);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(form.locator('[name=aroma]')).toHaveValue(choiceId(1));
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await clear.click();
  await expect(bar.locator('.pill')).toHaveCount(0);
});

test('calendar loads complete months, retries a failed continuation and pages a selected day', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00Z'));
  await currentTerms(page);
  await page.route(pattern('session/'), (r) => respond(r, session('Owner')));
  await page.route(pattern('tea-types/'), (r) => respond(r, []));
  const sessions = Array.from({ length: 22 }, (_, index) => ({
    id: 22 - index,
    tracking: true,
    choices: [],
    profile: { publication_id: 1, groups: [{ number: 1, picks: [] }] },
    started_at: index === 21 ? '2026-12-02T10:00:00Z' : '2026-12-19T13:00:00Z',
    tea: {
      id: 4,
      name: index === 21 ? 'White Peony' : 'Golden Buds',
      type: 1,
      type_name: 'Oolong',
      archived_at: null,
    },
  }));
  let failed = false;
  const reads = [];
  await page.route(matches('tastings/'), (r) => {
    const {
      start,
      end,
      page: current,
    } = Object.fromEntries(new URL(r.request().url()).searchParams);

    if (start && start !== end) {
      reads.push(current);

      if (!failed && current === '2') {
        failed = true;
        return r.abort('failed');
      }
    }

    const rows = sessions.filter(
      (row) =>
        !start || (row.started_at.slice(0, 10) >= start && row.started_at.slice(0, 10) <= end),
    );
    return respond(r, {
      results: rows.slice((current - 1) * 20, current * 20),
      total: rows.length,
      profile_faces: rows.length ? [{ publication_id: 1, revision: 1, drawing: null }] : [],
      aromas: [],
    });
  });
  await page.goto('/');
  const calendar = page.getByRole('region', { name: 'Tasting calendar' });
  await expect(calendar.getByText('Retry')).toBeVisible();
  await expect(page.locator('article')).toHaveCount(20);
  await expect(calendar.locator('[aria-pressed]')).toHaveCount(0);
  await calendar.getByText('Retry').click();
  await expect(calendar).toContainText('22 tastings · 2 days');
  expect(reads).toEqual(['1', '2', '1', '2']);
  const late = calendar.getByRole('button', { name: /2 December, 1 tasting/ });
  await late.hover();
  await expect(page.getByRole('tooltip')).toContainText('White Peony');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await page.mouse.move(0, 0);
  const busy = calendar.getByRole('button', { name: /19 December, 21 tastings/ });
  await busy.focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tooltip')).toContainText('17 more');
  await page.keyboard.press('Enter');
  await expect(busy).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.locator('article')).toHaveCount(1);
  await expect(page.locator('article')).toHaveText(/Golden Buds/);
  await page.getByRole('button', { name: /Remove Day/ }).click();
  await expect(page.locator('article')).toHaveCount(20);
  expect(reads).toHaveLength(4);
  await calendar.getByRole('button', { name: 'Previous month' }).click();
  await expect(calendar).toContainText('0 tastings · 0 days');
  await calendar.getByText('This month').click();
  await expect(late).toBeVisible();
});
