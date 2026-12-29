const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, move, write, wheelDefault } = require('#browser/shared/fixture.js');
const { filter } = require('#browser/history/filters.js');

test.skip(!process.env.MOCK_OAUTH);

test('album uses saved publications and sparse infusions through correction and restore', async ({
  page,
}) => {
  test.setTimeout(90000);
  const { id, get, name, wheel, path } = await fixture(page, 'github', true, 'room');
  const detail = await get('tastings/' + id + '/');
  const later = await wheelDefault(page, 'shino');
  expect(later.id).not.toBe(wheel.id);
  const extra = await write(page, 'tastings/', {
    draft_id: require('node:crypto').randomUUID(),
    tea: detail.tea.id,
    wheel: later.id,
    started_at: new Date().toISOString(),
    tracking: false,
    groups: [{ picks: detail.groups[0].picks }],
  });
  const calls = [];
  page.on('request', (req) => {
    const url = new URL(req.url());

    if (url.pathname.startsWith('/api/v2/')) calls.push([req.method(), url.pathname]);
  });
  await page.goto('/');
  await filter(page, 'name', name);
  const cards = page.locator('article.record');
  await expect(cards).toHaveCount(2);
  const first = cards.first();
  const saved = cards.last();
  await expect(first).toHaveAttribute('data-publication', String(later.id));
  await expect(saved).toHaveAttribute('data-publication', String(detail.wheel.id));
  await expect(saved.locator('.pill')).toHaveCount(2);
  await expect(saved.locator('[data-points]')).toHaveAttribute('data-points', '3');
  await expect(first.locator('[data-points]')).toHaveAttribute('data-points', '1');
  expect(
    calls.filter(([method, url]) => method !== 'GET' || /\/(wheels\/|tastings\/\d+)/.test(url)),
  ).toEqual([]);
  await expect(cards.locator('button, [aria-haspopup], [tabindex]')).toHaveCount(0);
  await expect(cards.getByRole('link')).toHaveCount(2);
  const review = saved.getByRole('link', { name });
  await expect(review).toHaveAttribute('href', path);
  await expect(first.getByRole('link')).toHaveAttribute('href', '/tastings/' + extra.id);
  const before = await page.evaluate(() => localStorage.getItem('tea.drafts'));
  await first.getByRole('link').focus();
  await page.keyboard.press('Tab');
  await expect(review).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await saved.scrollIntoViewIfNeeded();
  const square = await saved.locator('[data-revision]').boundingBox();
  const card = await saved.boundingBox();
  const position = {
    x: square.x - card.x + square.width / 2,
    y: square.y - card.y + square.height / 2,
  };
  await saved.click({ position });
  await expect(page).toHaveURL(new RegExp(path + '$'));
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('tea.drafts'))).toEqual(before);
  const target = 'tastings/' + id + '/';
  await write(page, target, { rating: 5 }, 'PATCH');
  await move(page, target, 'trashed');
  await move(page, target, 'active');
  await page.goto('/');
  await filter(page, 'name', name);
  await expect(saved.getByRole('img', { name: /Rating 5/ })).toBeVisible();
  await expect(saved.locator('[data-points]')).toHaveAttribute('data-points', '3');
  expect((await get(target)).groups).toEqual(detail.groups);
  await first.getByRole('link').press('Enter');
  await expect(page).toHaveURL(new RegExp('/tastings/' + extra.id + '$'));
});
