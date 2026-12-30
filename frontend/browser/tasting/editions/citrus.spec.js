const { test, expect } = require('#browser/shared/api/traffic.js');
const { enableStyles } = require('#browser/profile/styleFlag.js');
const { login } = require('#browser/shared/login.js');
const { issue, read } = require('#browser/shared/fixture.js');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

async function projections(page) {
  const view = (name) => page.getByRole('tab', { name, exact: true });
  await expect(page.locator('svg[data-artwork=citrus] [data-ring=outer]')).toHaveCount(128);
  await view('Taste profile').click();
  await expect(page.locator('[data-ready="2d"] [data-citrus-plate]')).toBeVisible();
  const select = page
    .locator('select')
    .filter({ has: page.locator('option', { hasText: 'Mandarin' }) });
  await select.selectOption({ label: 'Mandarin' });
  const trace = page.locator('tr[data-trace=true] td button');
  await expect(trace).toHaveCount(2);
  await view('Taste evolution 3D').click();
  const canvas = page.locator('[data-ready="3d"] canvas');
  await expect(canvas).toBeVisible();
  const mesh = page.getByRole('checkbox', { name: 'Mesh', exact: true });
  await expect(mesh).not.toBeChecked();
  await mesh.check();
  await view('Taste profile').click();
  await expect(mesh).toHaveCount(0);
  await view('Taste evolution 3D').click();
  await expect(mesh).toBeChecked();
  await mesh.uncheck();
  await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-links', '0');
  await expect(trace).toHaveCount(2);
  await canvas.press('ArrowRight');
  await canvas.press('Home');
  await expect(trace.first()).toHaveAttribute('aria-label', /Intensity 5/);
  await expect(trace.last()).toHaveAttribute('aria-label', /Intensity 2/);
  await view('Full wheel').click();
}

// Only for a disposable database. Restore the original offer even if an assertion fails.
test('Citrus survives withdrawal, draft recovery, saving and public review in all three views', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  test.setTimeout(120000);
  const admin = await newPage();
  await admin.goto('/admin/tea/wheel/');
  await admin.locator('#id_username').fill('browser-admin');
  await admin.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await admin.getByRole('button', { name: 'Log in' }).click();
  await admin.getByRole('link', { name: 'Wheel availability' }).click();
  const citrus = admin.getByRole('switch', { name: 'Citrus' });
  await expect(citrus).toBeChecked();
  const gallery = page.locator('[data-trigger=gallery]');
  await enableStyles(page);
  await page.goto('/new-degustation');
  await gallery.click();
  const option = page.locator('[data-choose=citrus]');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(option).toBeVisible();
  try {
    await option.click();
    await expect(gallery).toHaveAccessibleName(/Citrus/);
    await page.getByText('Track infusions').click();
    await expect(page.getByLabel('Track infusions')).toBeChecked();
    await expect(page.getByText('Infusion 1 · current', { exact: true })).toBeVisible();
    const mandarin = page.locator('[data-ring=outer][aria-label=Mandarin]');
    await mandarin.press('5');
    await expect(page.locator('.tray [data-intensity]')).toHaveText('5');
    const number = page.getByLabel('Infusion number');
    await number.fill('3');
    await number.press('Enter');
    await expect(page.getByText('Infusion 3 · current', { exact: true })).toBeVisible();
    await mandarin.press('2');
    await expect(page.locator('.tray [data-intensity]')).toHaveText(['5', '2']);
    await citrus.click();
    await expect(citrus).not.toBeChecked();
    await page.reload();
    await projections(page);
    await login(page);
    await page.getByText('New tea', { exact: true }).click();
    await page.getByLabel('Tea name').fill('Citrus ' + Date.now());
    await page.getByLabel('Tea type').selectOption({ label: 'Green' });
    await page.getByText('Save tasting', { exact: true }).click();
    await expect(page).toHaveURL(/saved=/);
    const id = new URL(page.url()).searchParams.get('saved');
    const detail = 'tastings/' + id + '/';
    const result = await read(page, detail);
    expect(result.wheel.edition.key).toBe('citrus');
    expect(result.wheel.revision).toBe(5);
    expect(result.groups.map((g) => g.number)).toEqual([1, 3]);
    await page.goto('/' + detail.slice(0, -1));
    await expect(gallery).toHaveCount(0);
    await projections(page);
    const share = await issue(page, detail);
    const visitor = await newPage();
    await visitor.goto(share.path);
    await projections(visitor);
    await visitor.close();
  } finally {
    if (!(await citrus.isChecked())) await citrus.click();

    await expect(citrus).toBeChecked();
    await admin.close();
  }
});
