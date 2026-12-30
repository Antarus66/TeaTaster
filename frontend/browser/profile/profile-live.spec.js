const { enableStyles } = require('#browser/profile/styleFlag.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { reject, respond } = require('#browser/shared/api/mocks.js');
const { read, roomDefault, wheelDefault } = require('#browser/shared/fixture.js');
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

test('live 3D rests on the wheel until a second infusion has choices', async ({ page }) => {
  await wheelDefault(page, 'minimal');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/new-degustation');
  const tower = tab(page, 'Taste evolution 3D');
  const full = tab(page, 'Full wheel');
  const stage = page.locator('[data-ready="3d"]');
  const caption = stage.locator('[role=status]');
  const second = 'Add a second infusion to see taste evolution in 3D.';
  const wheelCenter = () =>
    stage.locator('[data-projection=true]').evaluate((wheel) => {
      const rect = wheel.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
  await leaf(page).press('Enter');
  await expect(page.getByLabel('Remove Lemon', { exact: true })).toBeVisible();
  await tower.click();
  await expect(caption).toHaveText('Track infusions to see taste evolution in 3D.');
  await expect(stage.locator('[data-level]')).toHaveCount(0);
  const ground = await wheelCenter();
  await full.click();
  await page.getByLabel('Track infusions').click();
  await page.getByLabel('Lemon 1', { exact: true }).check();
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.getByLabel('Remove Lemon · Infusion 1')).toBeVisible();
  await tower.click();
  await expect(caption).toHaveText(second);
  expect(await wheelCenter()).toBeCloseTo(ground, 1);
  // Glazed Cup has a decorative WebGL layer behind the interactive canvas.
  const canvas = stage.locator('canvas[role=img]');
  await expect(stage).toHaveAttribute('data-angle', '0.28');
  await canvas.press('ArrowRight');
  await expect(stage).toHaveAttribute('data-angle', '0.49');
  await canvas.press('=');
  await expect(stage).toHaveAttribute('data-zoom', '1.18');
  await canvas.press('Home');
  await expect(stage).toHaveAttribute('data-angle', '0.28');
  await expect(stage).toHaveAttribute('data-zoom', '1.00');
  await expect(caption).toHaveText(second);
  await tab(page, 'Taste profile').click();
  await expect(page.getByText(second)).toHaveCount(0);
  await full.click();
  await choose(page, 2);
  await tower.click();
  await expect(caption).toHaveText(second);
  await expect(stage.locator('[data-level]')).toHaveCount(1);
  await full.click();
  await leaf(page, 'Rose').press('Enter');
  const remove = page.getByLabel('Remove Rose · Infusion 2');
  await expect(remove).toBeVisible();
  await tower.click();
  const level = stage.locator('[data-level="2"]');
  await expect(level).toHaveAttribute('aria-pressed', 'false');
  await level.click();
  await expect(level).toHaveAttribute('aria-pressed', 'true');
  await expect(caption).toHaveCount(0);
  const raised = await level.boundingBox();
  expect(raised.y + raised.height / 2).toBeLessThan(await wheelCenter());
  await page
    .getByRole('button', { name: 'All', exact: true })
    .and(page.locator('[aria-pressed]'))
    .click();
  await expect(level).toHaveAttribute('aria-pressed', 'false');
  expect(await level.boundingBox()).toEqual(raised);
  await page.getByRole('table').getByRole('button', { name: 'Lemon', exact: true }).click();
  await expect(caption).toHaveCount(0);
  await full.click();
  await remove.click();
  await expect(remove).toHaveCount(0);
  await tower.click();
  await expect(caption).toHaveText(second);
  await expect(stage.locator('[data-level="2"]')).toHaveCount(0);
  await full.click();
  await page.getByLabel('Remove Lemon · Infusion 1').click();
  await tower.click();
  await expect(stage).toHaveAttribute('data-points', '0');
  await expect(caption).toHaveCount(0);
});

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
  await page.emulateMedia({ reducedMotion: 'reduce' });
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
  await expect(group(3)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('button', { name: /^(Play|Pause)$/ })).toHaveCount(0);
  const column = page.getByRole('group', { name: 'Infusion levels', exact: true });
  const all = column.getByRole('button', { name: 'All', exact: true });
  await expect(page.getByRole('checkbox', { name: 'Names', exact: true })).toHaveCount(0);
  await expect(all).toBeDisabled();
  await group(3).click();
  await all.click();
  await expect(all).toBeDisabled();
  await expect(group(3)).toHaveAttribute('aria-pressed', 'false');
  await tab(page, 'Full wheel').click();
  await expect(leaf(page)).toBeVisible();
  expect(await draft(page)).toEqual(original);
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.locator('[data-ready="3d"]')).toBeVisible({ timeout: 15_000 });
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

async function rotateByTouch(page, canvas) {
  const client = await page.context().newCDPSession(page);
  const bounds = await canvas.boundingBox();
  const x = Math.round(bounds.x + bounds.width / 2);
  const y = Math.round(bounds.y + bounds.height / 2);
  const touch = (type, touchPoints) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', [{ x, y }]);
  await touch('touchMove', [{ x: x + 70, y }]);
  await touch('touchEnd', []);
  await client.detach();
}

test.describe('Watercolor', () => {
  test.use({ viewport: { width: 1440, height: 900 }, hasTouch: true, reducedMotion: 'reduce' });

  test('Brush wakes keeps the trace, working infusion and pinned draft through reversal', async ({
    page,
  }) => {
    test.skip(!process.env.MOCK_OAUTH);
    await page.goto('/');
    await login(page);
    const session = await read(page, 'session/');
    await page.route(pattern('session/'), (route) =>
      respond(route, {
        ...session,
        user: { ...session.user, premium_styles: true },
        feature_flags: { ...session.feature_flags, tasting_styles: true, premium_wheels: true },
      }),
    );
    await roomDefault(page);
    await page.goto('/new-degustation');
    await expect(page.getByLabel('Profile menu')).toBeVisible();
    await page.getByLabel('Track infusions').click();
    await expect.poll(async () => (await draft(page)).tracking).toBe(true);
    await leaf(page, 'Jasmine').press('Enter');
    await expect(page.getByLabel('Remove Jasmine · Infusion 1')).toBeVisible();
    await choose(page, 3);
    await leaf(page, 'Jasmine').press('4');
    await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
    const before = await draft(page);
    const picker = page.locator('[data-trigger=gallery]');
    await picker.click();
    await page.locator('[data-style=brush]').click();
    await expect(picker).toHaveAccessibleName(/Brush wakes/);

    const plan = tab(page, 'Taste profile');
    const tower = tab(page, 'Taste evolution 3D');
    const stage = page.locator('[data-ready="3d"]');
    const table = page.getByRole('table');
    const jasmine = table.getByRole('button', { name: 'Jasmine', exact: true });
    await plan.click();
    const flat = page.locator('[data-ready="2d"]');
    await expect(flat).toHaveAttribute('data-points', '2');
    await table.getByRole('button', { name: 'Infusion 3', exact: true }).click();
    await expect(flat).toHaveAttribute('data-points', '1');
    await expect(table.getByRole('button', { name: 'Infusion 3', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page
      .getByRole('button', { name: 'All', exact: true })
      .and(page.locator('[aria-pressed]'))
      .click();
    await expect(flat).toHaveAttribute('data-points', '2');
    await expect(
      table.getByRole('button', { name: /Jasmine · Infusion 1 · Intensity unset/ }),
    ).toBeVisible();
    const cell = table.getByRole('button', { name: /Jasmine · Infusion 3 · Intensity 4/ });
    await cell.press('Space');
    await expect(cell).toHaveAttribute('aria-pressed', 'true');
    await tower.click();
    await expect(stage.locator('[data-level]')).toHaveCount(2);
    await expect(stage.locator('[data-level="2"]')).toHaveCount(0);
    await expect(cell).toHaveAttribute('aria-pressed', 'true');
    const canvas = stage.locator('canvas[role=img]');
    const initial = await stage.getAttribute('data-angle');
    await canvas.press('ArrowRight');
    await expect(stage).not.toHaveAttribute('data-angle', initial);
    await canvas.press('=');
    await expect(stage).toHaveAttribute('data-zoom', '1.18');
    await canvas.press('Home');
    await expect(stage).toHaveAttribute('data-zoom', '1.00');
    await expect(stage).toHaveAttribute('data-angle', initial);
    await rotateByTouch(page, canvas);
    await expect(stage).not.toHaveAttribute('data-angle', initial);
    const names = page.getByRole('checkbox', { name: 'Names' });
    const levels = page.getByRole('checkbox', { name: 'Infusions' });
    await expect(names).toBeChecked();
    await names.uncheck();
    await expect(levels).toBeChecked();
    await levels.uncheck();
    await names.check();
    await expect(levels).not.toBeChecked();
    await levels.check();

    await jasmine.click();
    await expect(jasmine).toHaveAttribute('aria-pressed', 'true');
    await tab(page, 'Infusions').click();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await plan.click();
    await expect(page.locator('[data-ready="moving"]')).toBeAttached();
    await tower.click();
    await expect(stage).toBeVisible();
    await expect(tab(page, 'Infusions')).toHaveAttribute('aria-selected', 'true');
    await tab(page, 'Table').click();
    await expect(jasmine).toHaveAttribute('aria-pressed', 'true');
    await tab(page, 'Full wheel').click();
    await expect(page.getByLabel('Infusion number')).toHaveValue('3');
    await expect(page.locator('svg[data-artwork=ink]').first()).toBeVisible();
    const pinned = await draft(page);
    expect(pinned.wheel.edition.key).toBe('ink-currents');
    expect(pinned.wheel.id).not.toEqual(before.wheel.id);
    expect(pinned).toMatchObject({
      picks: before.picks,
      intensities: before.intensities,
      current: before.current,
    });
    await page.reload();
    await expect(picker).toHaveAccessibleName(/Brush wakes/);
    expect(await draft(page)).toEqual(pinned);
  });
});

test.describe('phone profile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' });

  test('localized inspection and touch shortcuts keep the original working group', async ({
    page,
  }) => {
    await wheelDefault(page, 'citrus');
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
    await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
    await expect(page.getByRole('table').getByRole('button', { name: 'Пролив 2' })).toHaveCount(0);
  });
});
