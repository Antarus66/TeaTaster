const { test, expect } = require('@playwright/test');
const { fixture } = require('./fixture');
test.skip(!process.env.MOCK_OAUTH);
test('historical wheel ignores drift, filters without mutation and survives resize', async ({
  page,
}) => {
  const { path, get, id, wheel } = await fixture(page);
  const saved = () => get('tastings/' + id + '/');
  const before = await saved();
  await page.goto('/new-degustation');
  await page.getByLabel('Raspberry').press('Enter');
  const local = () => page.evaluate(() => localStorage['tea.drafts']);
  await expect
    .poll(
      async () =>
        Object.keys(Object.values(JSON.parse(await local()).slots).flat()[0].picks).length,
    )
    .toBe(1);
  const draft = await local();
  const edited = structuredClone(wheel);
  edited.id++;
  edited.root.children[0].en = 'Changed';
  edited.root.children.pop();
  await page.route('**/wheels/current/', (r) => r.fulfill({ json: edited }));
  await page.goto(path);
  const svg = page.locator('svg[aria-label="Aroma wheel"]');
  await expect(svg.locator('[data-ring]')).toHaveCount(142);
  await expect(svg.locator('[data-selected=true]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Infusion 1' }).click();
  await expect(svg.locator('[data-selected=true]')).toHaveText('Lemon');
  await svg.getByLabel('Fruits', { exact: true }).press('Enter');
  await svg.locator('[data-selected=true]').dispatchEvent('click');
  await page.setViewportSize({ width: 390, height: 750 });
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'UA' }).click();
  await expect(svg.locator('[data-selected=true]')).toHaveText('Лимон');
  await page.getByRole('button', { name: 'Infusion 3' }).click();
  await expect(svg.locator('[data-selected=true]')).toHaveCount(2);
  expect(await local()).toBe(draft);
  expect(await saved()).toEqual(before);
});
