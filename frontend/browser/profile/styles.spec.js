const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { pattern } = require('#browser/shared/api/protocol.js');
const { fixture } = require('#browser/shared/fixture.js');
const { respond } = require('#browser/shared/api/mocks.js');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const trigger = (page) => page.locator('[data-trigger=gallery]');
const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const snapshot = (page) =>
  page.evaluate(() => Object.values(JSON.parse(localStorage['tea.drafts']).slots).flat()[0]);
const lemon = (page) => page.locator('[data-ring=outer][aria-label=Lemon]');

async function choose(page, key) {
  await trigger(page).click();
  const gallery = page.getByRole('dialog');
  await gallery.locator('[data-style=' + key + ']').click();
  await expect(gallery).toHaveCount(0);
  await expect(trigger(page)).toBeFocused();
}

async function example(page) {
  await trigger(page).press('Enter');
  const gallery = page.getByRole('dialog');
  await gallery.locator('[data-style=brush]').press('Enter');
  const wheel = gallery.getByRole('tab', { name: 'Full wheel', exact: true });
  await expect(wheel).toHaveAttribute('aria-selected', 'true');
  await expect(gallery.locator('[data-sample]')).toHaveCount(0);
  await expect(gallery.getByText('Yunnan Dian Hong · Eight sample infusions')).toHaveCount(0);
  const art = gallery.locator('svg[data-artwork=ink]');
  await expect(art.locator('[data-ring=outer]')).toHaveCount(128);
  await expect(art.locator('[data-ink-bands] [data-category]')).toHaveCount(32);
  const sample = await art
    .locator('[data-ring=outer]')
    .evaluateAll((nodes) =>
      nodes.map((node) => [node.getAttribute('aria-label'), node.getAttribute('aria-pressed')]),
    );
  await gallery.getByRole('tab', { name: 'Taste profile', exact: true }).click();
  await expect(gallery.locator('[data-ready="2d"]')).toBeVisible();
  await expect(gallery.getByText('Jasmine', { exact: true }).first()).toBeVisible();
  await gallery.getByRole('tab', { name: 'Taste evolution 3D', exact: true }).click();
  const stage = gallery.locator('[data-ready="3d"]');
  await expect(stage).toBeVisible();
  const angle = await stage.getAttribute('data-angle');
  await stage.locator('canvas[role=img]').press('ArrowRight');
  await expect(stage).not.toHaveAttribute('data-angle', angle);
  await page.keyboard.press('Escape');
  await expect(trigger(page)).toBeFocused();
  return sample;
}

test('the free gallery keeps the draft intact across editing, measured views and locked previews', async ({
  page,
}) => {
  await enableStyles(page);
  await page.goto('/new-degustation');
  await expect(trigger(page)).toHaveAccessibleName(/Shino/);
  await lemon(page).press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  const before = await snapshot(page);
  const calls = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/')) calls.push(req.method() + ' ' + new URL(req.url()).pathname);
  });
  await trigger(page).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[data-choose]')).toHaveCount(4);
  expect(
    await dialog
      .locator('[data-choose]')
      .evaluateAll((nodes) => nodes.map((node) => node.dataset.choose)),
  ).toEqual(['shino', 'room', 'cloudy-mountains', 'citrus']);

  for (const style of ['minimalist', 'lotus']) {
    const card = dialog.locator('[data-style=' + style + ']');
    await card.click();
    await expect(dialog.locator('[data-back]')).toBeVisible();

    if (style === 'lotus') {
      await expect(dialog.getByRole('tab', { name: 'Full wheel', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(dialog.locator('svg[data-artwork=lotus] [data-ring=outer]')).toHaveCount(128);
      await dialog.getByRole('tab', { name: 'Taste profile', exact: true }).click();
      await expect(dialog.locator('[data-ready="2d"]')).toBeVisible();
      await dialog.getByRole('tab', { name: 'Taste evolution 3D', exact: true }).click();
      await expect(dialog.locator('[data-ready="3d"]')).toBeVisible();
    }

    await dialog.locator('[data-back]').click();
    await expect(card).toBeFocused();
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  const sample = await example(page);
  expect(await snapshot(page)).toEqual(before);
  const current = 'GET /api/v2/wheels/current/';
  expect(calls).toEqual([current, current]);
  await choose(page, 'classic');
  await expect(page.locator('[data-artwork=classic] [data-ring]')).toHaveCount(142);
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
  await choose(page, 'shino');
  await expect(trigger(page)).toHaveAccessibleName(/Shino/);
  await tab(page, 'Taste evolution 3D').click();
  const stage = page.locator('[data-ready="3d"]');
  await stage.locator('canvas[role=img]').press('ArrowRight');
  await stage.locator('canvas[role=img]').press('=');
  await choose(page, 'classic');
  await expect(trigger(page)).toHaveAccessibleName(/Tea Room/);
  await expect(stage).toHaveAttribute('data-zoom', '1.18');
  await expect(stage).toHaveAttribute('data-angle', '-0.45');
  await expect(stage).toHaveAttribute('data-points', '1');
  await tab(page, 'Full wheel').click();
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
  const after = await snapshot(page);
  expect(after.wheel.edition.key).toBe('room');
  expect(after).toMatchObject({
    picks: before.picks,
    intensities: before.intensities,
    started: before.started,
    id: before.id,
  });
  expect(after.wheel.id).not.toBe(before.wheel.id);
  await lemon(page).press('5');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('5');
  const taste = page.locator('[data-ring=taste]').first();
  await taste.press('Enter');
  // A concurrent draft revision invalidates an in-flight gallery refresh.
  await expect(taste).toHaveAttribute('aria-pressed', 'true');
  expect(await example(page)).toEqual(sample);
  const pinned = (key) =>
    'GET /api/v2/wheels/' + before.wheel.alternatives.find((option) => option.key === key).id + '/';
  expect(calls).toEqual([
    current,
    current,
    current,
    pinned('room'),
    current,
    pinned('shino'),
    current,
    pinned('room'),
    current,
  ]);
  await page.getByRole('button', { name: /^Remove Lemon · Intensity 5/ }).click();
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(trigger(page)).toHaveAccessibleName(/Tea Room/);
});

test('a saved premium drawing survives lost access without enabling the picker', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  const { get, path, id } = await fixture(page, 'github', true, 'room');
  const original = await get('tastings/' + id + '/');
  const session = await get('session/');
  let granted = true;
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session,
      feature_flags: { ...session.feature_flags, tasting_styles: true },
      user: { ...session.user, premium_styles: granted },
    }),
  );

  for (const [style, drawing] of [
    ['brush', 'ink'],
    ['ripple', 'ripple'],
    ['folds', 'mountain'],
  ]) {
    const edition = { key: style, name: 'Historical', style, artwork_version: 1 };
    await page.route(pattern('tastings/' + id + '/'), async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.data.wheel.edition = edition;
      await route.fulfill({ response, json });
    });
    await page.goto(path);
    await expect(page.locator('[data-artwork=' + drawing + ']')).toBeVisible();
    await expect(trigger(page)).toHaveCount(0);
    await tab(page, 'Taste evolution 3D').click();
    const stage = page.locator('[data-ready="3d"]');
    await expect(stage).toHaveAttribute('data-points', '3');
    granted = false;
    const refreshed = page.waitForResponse(pattern('session/'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await refreshed;
    await expect(stage.locator('svg')).toHaveAttribute('data-artwork', drawing);
    await tab(page, 'Full wheel').click();
    await expect(page.locator('.tray [data-intensity]')).toHaveText(['4', '2']);
    await expect(trigger(page)).toHaveCount(0);
  }

  expect(await get('tastings/' + id + '/')).toEqual(original);
});

test('missing aromas are removed immediately and Undo restores all original intensities', async ({
  page,
}) => {
  await enableStyles(page);
  await page.goto('/new-degustation');
  await lemon(page).press('3');
  await choose(page, 'classic');
  await page.locator('[data-ring=taste]').first().press('Enter');
  const original = await snapshot(page);
  await choose(page, 'shino');
  await expect(page.locator('[data-missing]')).toBeVisible();
  expect(Object.keys((await snapshot(page)).picks)).toHaveLength(1);
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  await page.locator('[data-undo]').click();
  await expect(trigger(page)).toHaveAccessibleName(/Tea Room/);
  const restored = await snapshot(page);
  expect(restored).toMatchObject({
    wheel: original.wheel,
    picks: original.picks,
    intensities: original.intensities,
  });
  await expect(page.locator('[data-missing]')).toHaveCount(0);
});

async function premiumPicker(page) {
  const { session } = require('#browser/shared/contracts.js');
  const { currentTerms } = require('#browser/shared/api/mocks.js');
  await currentTerms(page);
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session('Member', { premium_styles: true }),
      feature_flags: { tea_taster_probe: false, tasting_styles: true, premium_wheels: true },
    }),
  );
}

test('failed artwork uses Tea Room layout without rewriting the chosen edition', async ({
  page,
}) => {
  await premiumPicker(page);
  await page.goto('/new-degustation');
  await lemon(page).press('4');
  await choose(page, 'lotus');
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.fill;
    CanvasRenderingContext2D.prototype.fill = function () {
      CanvasRenderingContext2D.prototype.fill = original;
      throw Error('Missing pigment');
    };
  });
  await tab(page, 'Taste profile').click();
  expect((await snapshot(page)).wheel.edition.key).toBe('lotus');
  await expect(page.getByText(/This drawing is unavailable/)).toBeVisible();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '1');
  await choose(page, 'classic');
  await expect(page.getByText(/This drawing is unavailable/)).toHaveCount(0);
});

test.describe('phone gallery', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('touch selects a Lotus aroma and the tray removes it', async ({ page }) => {
    await premiumPicker(page);
    await page.goto('/new-degustation');
    await trigger(page).tap();
    await page.locator('[data-style=lotus]').tap();
    await expect(trigger(page)).toHaveAccessibleName(/Lotus/);
    await lemon(page).tap();
    await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Remove Lemon', exact: true }).tap();
    await expect(lemon(page)).toHaveAttribute('aria-pressed', 'false');
  });
});

test('only the hovered illustration animates and leaving restores the wheel', async ({ page }) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enableStyles(page);
  await page.goto('/new-degustation');
  await trigger(page).click();
  const before = await snapshot(page);
  const gallery = page.getByRole('dialog');
  const cards = gallery.locator('[data-style]');
  await expect(cards).toHaveCount(9);

  for (const card of await cards.all()) {
    const bounds = await card.boundingBox();
    expect(Math.abs(bounds.width - bounds.height)).toBeLessThan(1);
  }

  await expect(gallery.locator('canvas')).toHaveCount(0);
  await gallery.locator('[data-preview=cloudy-mountains]').hover();
  const mist = gallery.locator('[data-preview=cloudy-mountains] canvas');
  await expect(mist).toHaveCount(1);
  await expect(mist).toHaveAttribute('data-infusions', '8');
  await expect(mist).toHaveAttribute('data-points', '38');

  for (const view of ['profile', 'tower', 'wheel']) {
    await expect(mist).toHaveAttribute('data-view', view, { timeout: 10_000 });
  }

  expect(await snapshot(page)).toEqual(before);
  await page.mouse.move(1, 1);
  await expect(gallery.locator('canvas')).toHaveCount(0);
  const preview = gallery.locator('[data-preview=room]');
  await preview.hover();
  const canvas = gallery.locator('canvas');
  await expect(canvas).toHaveCount(1);

  for (const view of ['profile', 'tower', 'wheel']) {
    await expect(preview.locator('canvas')).toHaveAttribute('data-view', view, { timeout: 10_000 });
  }

  await gallery.locator('[data-preview=shino]').hover();
  await expect(canvas).toHaveAttribute('data-surface', 'painted-petals');
  await expect(canvas).toHaveAttribute('data-infusions', '8');
  await expect(canvas).toHaveAttribute('data-points', '38');
  await expect(canvas).toHaveAttribute('data-view', 'tower');
  await expect(canvas).toHaveAttribute('data-surface', 'kiln-freckles');
  await page.mouse.move(1, 1);
  await expect(canvas).toHaveCount(0);
  expect(await snapshot(page)).toEqual(before);
});

test('saving a switched wheel pins its artwork and observations across reloads', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  await enableStyles(page);
  const { get } = await fixture(page);
  await page.goto('/new-degustation');
  await lemon(page).press('4');
  await page.getByText('New tea', { exact: true }).click();
  const tea = 'Room tasting ' + Date.now();
  await page.getByLabel('Tea name').fill(tea);
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByRole('textbox', { name: 'Notes', exact: true }).fill('Warm finish');
  await choose(page, 'classic');
  await expect(trigger(page)).toHaveAccessibleName(/Tea Room/);
  await expect(page.getByLabel('Tea name')).toHaveValue(tea);
  await expect(page.getByRole('textbox', { name: 'Notes', exact: true })).toHaveValue(
    'Warm finish',
  );
  const { wheel, picks } = await snapshot(page);
  await page.getByText('Save tasting', { exact: true }).click();
  await expect(page).toHaveURL(/saved=/);
  const id = new URL(page.url()).searchParams.get('saved');
  const result = await get('tastings/' + id + '/');
  expect(result.wheel.id).toBe(wheel.id);
  expect(result.wheel.edition).toEqual(wheel.edition);
  expect(result.wheel.alternatives).toBeUndefined();
  expect(result.groups[0].picks).toEqual(Object.keys(picks));
  expect(result.notes).toBe('Warm finish');
  expect((await get('wheels/current/')).edition.key).toBe('shino');
  await page.goto('/tastings/' + id);
  await page.reload();
  await expect(page.locator('[data-saved-wheel=room]')).toBeVisible();
  await expect(page.locator('[data-artwork=classic] [data-selected=true]')).toHaveText('Lemon');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
  await expect(trigger(page)).toHaveCount(0);
});

async function checkShinoViews(page) {
  await tab(page, 'Taste profile').click();
  await expect(page.locator('[data-surface=painted-petals][data-ready="2d"]')).toHaveAttribute(
    'data-points',
    '1',
  );
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.locator('[data-surface=kiln-freckles][data-ready="3d"]')).toHaveAttribute(
    'data-points',
    '1',
  );
}

test('saving Shino pins its artwork and observations across reloads', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);
  await enableStyles(page);
  const { get } = await fixture(page);
  await page.goto('/new-degustation');
  await lemon(page).press('4');
  await page.getByText('New tea', { exact: true }).click();
  const tea = 'Shino tasting ' + Date.now();
  await page.getByLabel('Tea name').fill(tea);
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByRole('textbox', { name: 'Notes', exact: true }).fill('Warm finish');
  await choose(page, 'shino');
  await expect(trigger(page)).toHaveAccessibleName(/Shino/);
  await expect(page.getByLabel('Tea name')).toHaveValue(tea);
  await expect(page.getByRole('textbox', { name: 'Notes' })).toHaveValue('Warm finish');
  await expect(page.locator('[data-artwork=shino] [data-ring=outer]')).toHaveCount(128);
  await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
  await checkShinoViews(page);
  await tab(page, 'Full wheel').click();
  const { wheel, picks } = await snapshot(page);
  await page.getByText('Save tasting', { exact: true }).click();
  await expect(page).toHaveURL(/saved=/);
  const id = new URL(page.url()).searchParams.get('saved');
  const result = await get('tastings/' + id + '/');
  expect(result.wheel.id).toBe(wheel.id);
  expect(result.wheel.edition).toEqual(wheel.edition);
  expect(result.wheel.alternatives).toBeUndefined();
  expect(result.groups[0].picks).toEqual(Object.keys(picks));
  expect(result.notes).toBe('Warm finish');
  expect((await get('wheels/current/')).edition.key).toBe('shino');
  await page.goto('/tastings/' + id);
  await page.reload();
  await expect(page.locator('[data-saved-wheel=shino]')).toBeVisible();
  await expect(page.locator('[data-artwork=shino] [data-selected=true]')).toHaveText('Lemon');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
  await expect(trigger(page)).toHaveCount(0);
  await checkShinoViews(page);
});

test('detailed labels stay passive while aromas and fan folds remain usable', async ({ page }) => {
  await premiumPicker(page);
  await page.goto('/new-degustation');

  for (const style of ['shino', 'cloudy-mountains', 'citrus']) {
    await choose(page, style);
    const wheel = page.locator('svg[data-artwork=' + style + ']');
    await expect(wheel).toBeVisible();
    await expect(page.locator('.workspace [data-appearance="celadon-silk"]:visible')).toHaveCount(
      2,
    );
    const before = await snapshot(page);

    for (const tier of ['family', 'group']) {
      const label = wheel.locator('[data-tier=' + tier + ']').nth(2);
      await expect(label).toHaveAttribute('role', 'img');
      await expect(label).not.toHaveAttribute('tabindex');
      await expect(label).not.toHaveAttribute('aria-pressed');
      await expect(label).not.toHaveCSS('cursor', 'pointer');
      const band = label.locator('path').first();
      const resting = await band.evaluate((n) => getComputedStyle(n).fillOpacity);
      await label.hover();
      await expect(band).not.toHaveCSS('fill-opacity', resting);
      await label.click({ delay: 600 });
      await expect(wheel).toHaveCSS('outline-style', 'none');
      await page.mouse.move(2, 2);
      await expect(band).toHaveCSS('fill-opacity', resting);
      await expect(page.getByRole('slider')).toHaveCount(0);
    }

    expect(await snapshot(page)).toEqual(before);
    await lemon(page).press('Enter');
    await expect(lemon(page)).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page.locator('[data-family-browser], [data-list-note], .picks select'),
    ).toHaveCount(0);
    await page.getByLabel('Remove Lemon', { exact: true }).click();
  }

  await choose(page, 'folds');
  const fan = page.locator('svg[data-artwork=mountain]');
  const fold = fan.locator('[data-category][aria-pressed=false]').first();
  const id = await fold.getAttribute('data-category');
  const previous = await fan.locator('[data-ring]:visible').first().getAttribute('data-id');
  await fold.press('Space');
  await expect(fan.locator('[data-category][aria-pressed=true]')).toHaveAttribute(
    'data-category',
    id,
  );
  await expect(fan.locator('[data-ring]:visible').first()).not.toHaveAttribute('data-id', previous);
  await expect(page.locator('[data-family-browser], .picks select')).toHaveCount(0);
});

test.describe('Shino on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test('Shino lists citrus and picks Lemon by touch', async ({ page }) => {
    await enableStyles(page);
    await page.goto('/new-degustation');
    await choose(page, 'shino');
    await page.locator('[data-tier=group][aria-label=Citrus]').tap();
    const note = page.locator('[data-list-note]').filter({ hasText: 'Lemon' });
    await note.tap();
    await expect(note).toHaveAttribute('aria-pressed', 'true');
    const slider = page.getByRole('slider');
    const remove = page.getByRole('button', { name: 'Remove Lemon', exact: true });
    await expect(slider).toBeVisible();
    await expect(remove).toBeVisible();
    await slider.press('Escape');
    await note.tap();
    await expect(slider).toBeVisible();
    await expect(note).toHaveAttribute('aria-pressed', 'true');
    await slider.press('Escape');
    await remove.tap();
    await expect(note).toHaveAttribute('aria-pressed', 'false');
  });
});
