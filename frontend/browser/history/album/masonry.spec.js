const { randomUUID } = require('node:crypto');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { fixture, write } = require('#browser/shared/fixture.js');
const { filter } = require('#browser/history/filters.js');

test.skip(!process.env.MOCK_OAUTH);
test.use({ hasTouch: true, viewport: { width: 1440, height: 940 } });

async function seedAlbum(page) {
  const { id, get, wheel, name } = await fixture(page, 'github', false, 'room');
  const detail = await get('tastings/' + id + '/');
  const leaves = (node) => (node.children ? node.children.flatMap(leaves) : [node.id]);
  const ids = leaves(wheel.root);
  const now = Date.now();

  for (let i = 1; i <= 20; i++) {
    await write(page, 'tastings/', {
      draft_id: randomUUID(),
      tea: detail.tea.id,
      wheel: wheel.id,
      started_at: new Date(now - i * 60000).toISOString(),
      tracking: false,
      groups: [{ picks: ids.slice(0, i === 2 ? 40 : 1) }],
    });
  }

  return name;
}

test('masonry keeps timeline order and pagination beneath uneven columns', async ({ page }) => {
  test.setTimeout(120000);
  const name = await seedAlbum(page);
  await page.goto('/');
  await filter(page, 'name', name);
  const cards = page.locator('article.record');
  await expect(cards).toHaveCount(20);
  const links = cards.getByRole('link');
  const path = await links.nth(2).getAttribute('href');
  await links.nth(1).focus();
  await page.keyboard.press('Tab');
  await expect(links.nth(2)).toBeFocused();
  const reads = [];
  page.on('request', (req) => {
    if (/\/api\/v2\/(wheels\/|tastings\/\d+)/.test(req.url())) reads.push(req.url());
  });

  for (const width of [959, 960, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(links.nth(2)).toBeFocused();
    await expect
      .poll(() =>
        cards.evaluateAll((items) => {
          const boxes = items.map((e) => e.getBoundingClientRect());
          const [a, b, c, d] = boxes;
          const one = a.left === b.left;
          const parent = items[0].parentElement.getBoundingClientRect();
          const end = Math.max(...boxes.map((r) => r.bottom));
          const gap = one ? b.top - a.bottom : d.top - b.bottom;
          return (
            Math.abs(end - parent.bottom) < 1 &&
            Math.abs(gap - 16) < 1 &&
            (one || (c.height > d.height && d.left === b.left))
          );
        }),
      )
      .toBe(true);
  }

  expect(reads).toEqual([]);
  const next = page.getByText('Next', { exact: true });
  const bottom = await cards.evaluateAll((items) =>
    Math.max(...items.map((e) => e.getBoundingClientRect().bottom)),
  );
  expect((await next.boundingBox()).y).toBeGreaterThanOrEqual(bottom);
  await next.click();
  await expect(cards).toHaveCount(1);
  await page.getByText('Previous', { exact: true }).click();
  await expect(cards).toHaveCount(20);
  await links.nth(2).press('Enter');
  await expect(page).toHaveURL(new RegExp(path + '$'));
  await page.goBack();
  await expect(cards.first()).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const target = await links.first().getAttribute('href');
  await cards.first().tap({ position: { x: 10, y: 15 } });
  await expect(page).toHaveURL(new RegExp(target + '$'));
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
