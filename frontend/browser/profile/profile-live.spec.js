const { enableStyles } = require('#browser/profile/styleFlag.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { reject } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');

const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const leaf = (page, name = 'Lemon') => page.locator('[data-ring=outer][aria-label="' + name + '"]');
const draft = (page) =>
  page.evaluate(() => Object.values(JSON.parse(localStorage['tea.drafts']).slots).flat()[0]);

const choose = async (page, n) => {
  const input = page.getByLabel('Infusion number');
  await input.fill(String(n));
  await input.press('Enter');
  await expect(input).toHaveValue(String(n));
  await expect(page.locator('.tray [aria-current=true]')).toContainText('Infusion ' + n);
  // The number stepper updates optimistically before the draft write settles.
  await expect.poll(async () => (await draft(page)).current).toBe(n);
};

test('held pointer and unconfirmed slider release cannot edit a profile, including offline', async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/new-degustation');
  await expect(tab(page, 'Full wheel')).toHaveAttribute('aria-selected', 'true');
  await leaf(page).press('2');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('2');
  const before = await draft(page);
  await context.setOffline(true);

  for (const waitForSlider of [false, true]) {
    const path = leaf(page).locator('path').first();
    await path.hover();
    await page.mouse.down();

    if (waitForSlider) {
      const slider = page.getByRole('slider');
      await expect(slider).toBeVisible();
      const bounds = await slider.boundingBox();
      await page.mouse.move(bounds.x + bounds.width - 34, bounds.y + bounds.height / 2);
      await expect(slider).toHaveValue('5');
    }

    await tab(page, 'Full wheel').press('ArrowRight');
    await expect(tab(page, 'Taste profile')).toBeFocused();
    await expect(page.getByRole('slider')).toHaveCount(0);
    await page.mouse.up();
    await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
    await expect(
      page.getByRole('button', { name: /Lemon.*Intensity 2 of 5/ }).first(),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /Remove Lemon/ })).toHaveCount(0);
    await tab(page, 'Taste profile').press('Home');
    await expect(page.locator('.tray [data-intensity]')).toHaveText('2');
    expect(await draft(page)).toEqual(before);
  }

  await leaf(page).press('0');
  await expect(page.locator('.tray [data-intensity]')).toHaveCount(0);
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.getByRole('button', { name: /Lemon.*Intensity unset/ }).first()).toBeVisible();
  await tab(page, 'Full wheel').click();
  await page.getByRole('button', { name: 'Remove Lemon', exact: true }).click();
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '0');
  await expect(page.getByText('No aromas selected').first()).toBeVisible();
});

test('returning applies only an explicit group once and reveals its wrapped chips', async ({
  page,
}) => {
  await page.goto('/new-degustation');
  await page.getByText('Track infusions').click();
  await expect(page.getByLabel('Track infusions')).toBeChecked();

  for (let n = 1; n <= 6; n++) {
    if (n > 1) await choose(page, n);

    for (const name of ['Lemon', 'Dark honey', 'Jasmine', 'Roasted chestnut', 'Light honey']) {
      await leaf(page, name).press('3');
      await expect(
        page.getByRole('button', { name: new RegExp('Remove ' + name + ' · Infusion ' + n) }),
      ).toBeVisible();
    }
  }

  await choose(page, 3);
  const original = await draft(page);
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  const group = (n) =>
    page.getByRole('table').getByRole('button', { name: 'Infusion ' + n, exact: true });
  await expect(group(3)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /^(Play|Pause)$/ })).toHaveCount(0);
  const all = page.getByRole('button', { name: 'All', exact: true });
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await tab(page, 'Full wheel').click();
  await expect(leaf(page)).toBeVisible();
  expect(await draft(page)).toEqual(original);
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.locator('[data-ready="3d"]')).toBeVisible();
  await page.locator('[data-level="6"]').click();
  await expect(group(6)).toHaveAttribute('aria-pressed', 'true');
  await tab(page, 'Taste profile').click();
  await tab(page, 'Full wheel').click();
  await expect(leaf(page)).toBeVisible();
  await expect(page.getByLabel('Infusion number')).toHaveValue('6');
  await expect(page.locator('.tray [aria-current=true] > :first-child')).toBeInViewport();
  await expect.poll(async () => (await draft(page)).current).toBe(6);
  const updated = await draft(page);
  expect(updated.editedAt).toBeGreaterThan(original.editedAt);
  expect(updated).toEqual({
    ...original,
    editedAt: updated.editedAt,
    current: 6,
    revision: original.revision + 1,
  });
});

test('a pending save stays locked and a rejection returns to the intact form', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  await enableStyles(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/new-degustation');
  await login(page);
  await leaf(page).press('4');
  await page.getByText('New tea', { exact: true }).click();
  await page.getByLabel('Tea name').fill('Return to Spring Mist');
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByRole('textbox', { name: 'Notes', exact: true }).fill('Keep the notes');
  const response = Promise.withResolvers();
  await page.route(pattern('tastings/'), async (route) => {
    if (route.request().method() !== 'POST') return route.fallback();

    await response.promise;
    await reject(route, 400, 'Rejected');
  });
  await page.getByRole('button', { name: 'Save tasting' }).click();
  await expect(page.getByLabel('Tea name')).toBeDisabled();
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.locator('[data-ready="3d"]')).toBeVisible();
  const pending = (await draft(page)).pending;
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(0);
  expect(pending).toBeTruthy();
  expect((await draft(page)).pending).toEqual(pending);
  await tab(page, 'Taste profile').click();
  expect((await draft(page)).pending).toEqual(pending);
  await page.setViewportSize({ width: 740, height: 360 });
  response.resolve();
  await expect(tab(page, 'Full wheel')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(/Could not save/)).toBeVisible();
  await expect(page.getByLabel('Tea name')).toHaveValue('Return to Spring Mist');
  await expect(page.getByRole('textbox', { name: 'Notes', exact: true })).toHaveValue(
    'Keep the notes',
  );
  await expect(page.getByRole('textbox', { name: 'Notes', exact: true })).toBeEnabled();
  await expect(page.getByText(/Could not save/)).toBeInViewport();
  await page.locator('.switch').click();
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
});

test.describe('phone profile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

  test('localized inspection and touch shortcuts keep the original working group', async ({
    page,
  }) => {
    await page.goto('/new-degustation');
    await page.getByText('Track infusions').click();
    await expect(page.getByRole('button', { name: 'Add infusion' })).toBeVisible();
    await page.locator('[data-tier=group][aria-label=Citrus]').tap();
    await page
      .locator('[data-family-browser]')
      .getByRole('button', { name: 'Lemon', exact: true })
      .press('3');
    await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
    await page.getByLabel('Switch language').tap();
    await page.getByRole('menuitem', { name: 'Українська' }).tap();
    await tab(page, 'Профіль смаку').tap();
    await expect(page.locator('[data-ready="2d"]')).toBeVisible();
    await tab(page, 'Розвиток смаку 3D').tap();
    await expect(page.getByRole('checkbox', { name: 'Назви' })).toBeChecked();
    await tab(page, 'Повне коло').tap();
    await expect(page.locator('.tray [aria-current=true]')).toContainText('Пролив 1');
    await page.locator('.picks button').filter({ hasText: /^2$/ }).first().tap();
    await expect(page.locator('.tray [aria-current=true]')).toContainText('Пролив 2');
    await tab(page, 'Профіль смаку').tap();
    await expect(page.getByText('Ароматів не вибрано').first()).toBeVisible();
    await expect(page.getByRole('table').getByRole('button', { name: 'Пролив 2' })).toHaveCount(0);
  });
});
