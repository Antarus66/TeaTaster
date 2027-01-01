const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');
const { issue, read, wheelDefault } = require('#browser/shared/fixture.js');

test.use({ viewport: { width: 1440, height: 800 }, reducedMotion: 'reduce' });

async function inspect(page, count, touch = false) {
  await page.getByRole('tab', { name: 'Taste evolution 3D' }).click();
  const selector = page.locator('select:has(option:text-is("Almond"))');
  await selector.selectOption({ label: 'Almond' });
  const stage = page.locator('[data-surface="kiln-freckles"]');
  await expect(stage).toHaveAttribute('data-links', String(count));
  await stage.locator('canvas[role=img]').press('ArrowRight');
  await stage.locator('canvas[role=img]').press('=');
  await expect(stage).toHaveAttribute('data-zoom', '1.18');
  await stage.locator('canvas[role=img]').press('Home');
  const cells = page.locator('tr[data-trace=true] td button');

  if (touch) await cells.first().tap();
  else await cells.first().click();

  await expect(stage).toHaveAttribute('data-links', '0');
  await page.getByRole('table').getByRole('button', { name: 'Almond', exact: true }).press('Enter');
  await expect(stage).toHaveAttribute('data-links', String(count));
  return cells;
}

test('empty Shino shows the 3D saucer after switching from Taste profile', async ({ page }) => {
  await wheelDefault(page, 'shino');
  await page.goto('/new-degustation');
  await page.getByRole('tab', { name: 'Taste profile' }).click();
  await expect(page.locator('[data-ready="2d"]').getByText('No aromas selected')).toBeVisible();
  await page.getByRole('tab', { name: 'Taste evolution 3D' }).click();
  const saucer = page.locator('[data-ready="3d"][data-surface="shino-saucer"]');
  await expect(saucer.getByText('No aromas selected')).toBeVisible();
  await expect(saucer).toHaveAttribute('data-points', '0');
  await expect(saucer.locator('svg[data-artwork="shino"]')).toBeHidden();
  await page.getByRole('tab', { name: 'Full wheel' }).click();
  await page.locator('[data-ring=outer][aria-label=Almond]').press('Enter');
  await page.getByRole('tab', { name: 'Taste evolution 3D' }).click();
  await expect(page.locator('[data-surface="kiln-freckles"]')).toHaveAttribute('data-points', '1');
});

test('Shino fires measured runs after live edits, draft reload, save and shared inspection', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  test.setTimeout(150000);
  const pinned = await wheelDefault(page, 'shino');
  await page.goto('/new-degustation');
  await login(page);
  await page.getByLabel('Track infusions').click();
  await expect(page.getByLabel('Track infusions')).toBeChecked();
  const almond = page.locator('[data-ring=outer][aria-label=Almond]');
  const infusion = page.getByLabel('Infusion number');
  async function score(number, value) {
    await infusion.fill(String(number));
    await infusion.press('Enter');
    await expect(
      page.getByText('Infusion ' + number + ' · current', { exact: true }),
    ).toBeVisible();
    await almond.press(String(value));
    await expect(
      page.getByLabel('Remove Almond · Infusion ' + number + ' · Intensity ' + value),
    ).toBeVisible();
  }
  const full = page.getByRole('tab', { name: 'Full wheel' });
  await score(1, 3);
  await score(2, 5);
  await score(3, 4);
  await score(5, 2);
  await inspect(page, 2);
  await full.click();
  await page.getByLabel('Remove Almond · Infusion 2 ·').click();
  await inspect(page, 0);
  await full.click();
  await score(2, 1);
  await page.reload();
  const cells = await inspect(page, 2);
  await expect(cells.nth(1)).toHaveAttribute('aria-label', /Intensity 1/);
  await full.click();
  await page.getByText('New tea', { exact: true }).click();
  await page.getByLabel('Tea name').fill('Shino ' + Date.now());
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByText('Save tasting', { exact: true }).click();
  await expect(page).toHaveURL(/saved=/);
  const detail = 'tastings/' + new URL(page.url()).searchParams.get('saved') + '/';
  const saved = await read(page, detail);
  expect(saved.wheel.id).toBe(pinned.id);
  expect(saved.wheel.revision).toBe(pinned.revision);
  expect(saved.groups.map((g) => g.number)).toEqual([1, 2, 3, 5]);
  await page.goto('/' + detail.slice(0, -1));
  await inspect(page, 2);
  const share = await issue(page, detail);
  const visitor = await newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await visitor.goto(share.path);
  await inspect(visitor, 2, true);
  expect((await read(page, detail)).groups).toEqual(saved.groups);
});
