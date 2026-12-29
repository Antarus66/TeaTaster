const { roomDefault } = require('#browser/shared/fixture.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session, sampleWheel, choiceId } = require('#browser/shared/contracts.js');

test.use({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});

async function workspace(page, member = true) {
  const submissions = [];
  await page.route(pattern('**'), (r) => {
    const path = new URL(r.request().url()).pathname;

    if (path.endsWith('/session/')) {
      return respond(r, member ? session('Pat') : { user: null, csrf: 'fixture' });
    }

    if (path.endsWith('/wheels/current/') || path.endsWith('/wheels/' + sampleWheel.id + '/')) {
      return respond(r, sampleWheel);
    }

    if (path.endsWith('/tastings/') && r.request().method() === 'POST') {
      submissions.push(r.request().postDataJSON());
      return r.abort();
    }

    if (path.endsWith('/teas/')) {
      return respond(r, {
        results: [{ id: 1, type: 1, archived_at: null, name: 'Spring Mist', type_name: 'Oolong' }],
        next: null,
      });
    }

    return respond(r, [{ id: 1, name: 'Oolong' }]);
  });

  if (member) await currentTerms(page);

  await page.goto('/new-degustation');
  await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('width', '358px');
  await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('height', '358px');

  return submissions;
}

test('phone footer reveals invalid fields and preserves one wheel and save payload', async ({
  page,
}) => {
  const requests = await workspace(page);
  const summary = page.locator('.switch');
  const save = page.getByText('Save tasting', { exact: true });
  await expect(summary).toHaveCSS('height', '44px');
  await expect(save).toHaveCSS('height', '44px');
  await expect(save).toBeDisabled();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await save.tap();
  await expect(page.locator('#tea-choice')).toBeFocused();
  await page.getByText('New tea', { exact: true }).tap();
  await summary.tap();
  await save.tap();
  await expect(page.getByLabel('Tea name')).toBeFocused();
  await page.getByText('Cancel', { exact: true }).tap();
  await page.locator('#tea-choice').selectOption('1');
  await expect(page.getByLabel(/Zoom in|Zoom out/)).toHaveCount(0);
  const notes = page.getByLabel('Notes');
  await notes.fill('Plum');

  // Simulate reduced usable height while typing, then rotate.
  for (const [width, height] of [
    [320, 330],
    [740, 360],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });

    for (const control of [summary, save, page.locator('#tea-choice')]) {
      expect((await control.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }

    await expect(notes).toBeFocused();
    await expect(notes).toHaveValue('Plum');
    await expect(notes).toBeInViewport();
    await expect(page.locator('svg[data-aroma-wheel]')).toBeInViewport();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight))
      .toBe(0);
  }

  await summary.tap();
  await expect(summary).toContainText('Spring Mist');
  await page.locator('[data-aroma-wheel]').evaluate((e) => (e.dataset.same = 'yes'));

  for (const [width, height] of [
    [320, 568],
    [740, 360],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('[data-same=yes]')).toHaveCount(1);
    await expect(page.locator('textarea')).toHaveValue('Plum');
    await expect(page.getByLabel('Lemon', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  }

  await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('width', '358px');
  await expect(save).toBeInViewport({ ratio: 1 });
  await save.evaluate((e) => {
    e.click();
    e.click();
  });
  const retry = page.getByText('Retry save', { exact: true });
  await expect(page.getByText(/Save not confirmed/)).toBeVisible();
  expect(requests).toHaveLength(1);
  await page.reload();
  await page.getByRole('button', { name: 'Profile menu' }).tap();
  await page.getByRole('menuitem', { name: 'Settings' }).tap();
  await expect(page).toHaveURL('/settings');
  const settings = page.getByRole('main');
  await expect(settings).toContainText('unconfirmed save');
  await expect(settings.getByText('Clear draft now')).toHaveCount(0);
  await settings.getByRole('button', { name: 'Back to tasting' }).tap();
  await expect(page).toHaveURL(/\/new-degustation/);

  for (const [width, height] of [
    [740, 360],
    [320, 568],
  ]) {
    await page.setViewportSize({ width, height });
    await retry.scrollIntoViewIfNeeded();
    await expect(retry).toBeInViewport();
    expect(requests).toHaveLength(1);
  }

  await retry.tap();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[0]).toEqual(requests[1]);
});

test('phone tracking shortcuts preserve assignments and matrix cancellation', async ({ page }) => {
  await workspace(page, false);
  const provider = page.getByRole('button', { name: 'Sign in with Google' });
  await expect(provider).toBeHidden();
  await page.locator('.switch').tap();
  await expect(provider).toBeInViewport();
  await expect(page.getByText('The draft stays on this device.')).toBeInViewport();
  await expect(page.locator('#tea-choice')).toHaveCount(0);
  await page.locator('.switch').tap();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.getByText('Track infusions').tap();
  const matrix = page.getByRole('dialog');
  const end = matrix.getByRole('button', { name: '16–20', exact: true });
  await end.tap();
  await matrix.getByLabel('Lemon 20', { exact: true }).tap();
  await expect(matrix.getByLabel('Lemon 20', { exact: true })).toBeChecked();
  await page.getByText('Cancel', { exact: true }).tap();
  await page.getByText('Track infusions').tap();
  await end.tap();
  await expect(page.getByLabel('Lemon 20', { exact: true })).not.toBeChecked();
  await matrix.getByRole('button', { name: '1–5', exact: true }).tap();
  await page.getByLabel('Lemon 1', { exact: true }).check();
  await page.getByText('Confirm', { exact: true }).tap();
  await page.getByLabel('Add infusion').tap();
  const current = page.getByRole('button', { name: '2', exact: true });
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  await page.getByText('Infusion', { exact: true }).tap();
  const input = page.getByRole('spinbutton');

  for (const control of await page.locator('.steps button, .steps input').all()) {
    const box = await control.boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }

  await input.fill('20');
  await input.press('Enter');
  await expect(page.getByLabel('Add infusion')).toBeDisabled();
  expect(
    await page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest[0].picks),
  ).toEqual({ [choiceId(1)]: [1] });
  const first = page.locator('.tray .disclose');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  expect((await first.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await first.press('Enter');
  const remove = page.getByLabel('Remove Lemon · Infusion 1');

  for (const [width, height] of [
    [320, 568],
    [740, 360],
    [768, 1024],
    [1024, 768],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await remove.scrollIntoViewIfNeeded();
    await expect(remove).toBeInViewport();
    const target = await remove.boundingBox();
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(
      await page.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        document.documentElement.scrollHeight - innerHeight,
      ]),
    ).toEqual([0, 0]);
  }

  await remove.tap();
  await expect(first).toHaveCount(0);
  await expect(input).toHaveValue('20');
  await expect(page.locator('.tray [aria-current=true]')).toHaveCount(1);
});

test('tapping an infusion number selects offscreen rows and still allows cell edits', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await roomDefault(page);
  await page.goto('/new-degustation');
  const aromas = page.locator('[data-ring=outer]');

  for (let index = 0; index < 8; index++) {
    const aroma = aromas.nth(index);
    await aroma.press('Enter');
    await expect(aroma).toHaveAttribute('aria-pressed', 'true');
  }

  await page.getByText('Track infusions').tap();
  const matrix = page.getByRole('dialog');
  const number = matrix.locator('thead').getByText('1', { exact: true });
  const first = matrix.getByRole('checkbox', { name: /^Infusion 1 ·/ });
  const last = matrix.locator('tbody tr').last().getByRole('checkbox').first();
  const confirm = matrix.getByRole('button', { name: 'Confirm' });
  const checked = matrix.locator('tbody input:checked');
  await expect(matrix.getByRole('rowheader')).toHaveCount(8);
  await expect(last).not.toBeInViewport();
  await number.tap({ position: { x: 22, y: 9 } });
  await expect(checked).toHaveCount(8);
  await expect(last).toBeChecked();
  await expect(confirm).toBeEnabled();
  await last.scrollIntoViewIfNeeded();
  await last.tap();
  await expect(first).toBeInViewport({ ratio: 1 });
  await expect(first).toBeChecked({ indeterminate: true });
  await expect(checked).toHaveCount(7);
  await expect(confirm).toBeDisabled();
  await number.tap({ position: { x: 22, y: 9 } });
  await expect(last).toBeChecked();
  await expect(checked).toHaveCount(8);
  await expect(confirm).toBeEnabled();
});

test('invalid measurement returns to the original infusion', async ({ page }) => {
  const requests = await workspace(page);
  await page.getByText('Track infusions').tap();
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await page.locator('.switch').tap();
  await page.locator('#tea-choice').selectOption('1');
  const temperature = page.locator('.saveForm input[type=number]').first();
  await temperature.fill('-1');
  await page.locator('.switch').tap();
  await page.getByLabel('Add infusion').tap();
  await page.getByText('Save tasting', { exact: true }).tap();
  await expect(temperature).toBeFocused();
  await expect(temperature).toHaveValue('-1');

  for (const [width, height] of [
    [320, 568],
    [740, 360],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const message = page.locator('footer [role=alert]');
    await message.scrollIntoViewIfNeeded();
    await expect(message).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBe(0);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('[data-aroma-wheel]')).toHaveCSS('width', '840px');

  expect(requests).toEqual([]);
});

test('Save cannot submit an earlier pick while a removal waits for local storage', async ({
  page,
}) => {
  const requests = await workspace(page);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  const save = page.getByText('Save tasting', { exact: true });
  await expect(save).toBeEnabled();
  await page.locator('.switch').tap();
  await page.locator('#tea-choice').selectOption('1');
  await page.locator('.switch').tap();
  await page.evaluate(
    () =>
      new Promise((ready) => {
        void navigator.locks.request(
          'tea.drafts',
          () =>
            new Promise((release) => {
              window.releaseDraft = release;
              ready();
            }),
        );
      }),
  );
  try {
    await page.getByLabel('Remove Lemon', { exact: true }).tap();
    await save.tap();
    await expect(page.getByText(/Selections changed/)).toBeVisible();
  } finally {
    await page.evaluate(() => window.releaseDraft());
  }
  await expect(save).toBeDisabled();
  expect(requests).toEqual([]);
  await page.getByLabel('Lemon', { exact: true }).press('Enter');
  await save.tap();
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].groups[0].picks).toEqual([choiceId(1)]);
});

test('tapping a curved taste word toggles its sector', async ({ page }) => {
  await roomDefault(page);
  await page.goto('/new-degustation');
  const taste = page.locator('[data-ring="taste"]').filter({ hasText: 'Buttery' });
  const box = await taste.locator('textPath').boundingBox();

  for (const pressed of ['true', 'false']) {
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(taste).toHaveAttribute('aria-pressed', pressed);
  }
});
