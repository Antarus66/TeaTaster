const { test, expect } = require('#browser/shared/api/traffic.js');
const { randomUUID } = require('node:crypto');
const { enabled: premiumEnabled, grant, revoke } = require('#browser/profile/premium.js');
const { fixture, issue, send, wheelDefault } = require('#browser/shared/fixture.js');
const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { session: memberSession } = require('#browser/shared/contracts.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');

test.use({ reducedMotion: 'reduce' });

async function checkGateway(page, path) {
  const discovery = page.waitForResponse(
    (response) =>
      matches('session/')(new URL(response.url())) && response.request().method() === 'GET',
  );
  await page.goto(path);
  const { data } = await (await discovery).json();
  const enabled = data.feature_flags.tasting_styles;
  const editable = path === '/new-degustation';

  if (process.env.TEA_TEST_FLAGS) expect(enabled).toBe(process.env.TEA_TEST_FLAGS === 'on');

  await expect(page.getByRole('tab')).toHaveCount(3);
  await expect(page.locator('svg[data-artwork=shino]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled && editable ? 1 : 0);

  if (enabled && editable) {
    await page.locator('[data-trigger=gallery]').click();
    await expect(page.locator('[data-style=lotus]')).toBeVisible();
    await page.keyboard.press('Escape');
  }

  await page.getByRole('tab').nth(1).click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  await expect(page.locator('[data-trigger=gallery]')).toHaveCount(enabled && editable ? 1 : 0);
}

test('live tasting follows the gateway style decision', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await checkGateway(page, '/new-degustation');
});

test('private review keeps the saved wheel under either gateway decision', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { path } = await fixture(page, 'github', true);
  await checkGateway(page, path);
});

test('disabling the picker preserves a draft and its selected artwork', async ({ page }) => {
  test.skip(!process.env.MOCK_OAUTH);

  const { get } = await fixture(page, 'github', true);
  const session = await get('session/');
  let enabled = true;
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...session,
      user: { ...session.user, premium_styles: true },
      feature_flags: { tea_taster_probe: true, tasting_styles: enabled, premium_wheels: true },
    }),
  );
  await page.goto('/new-degustation');
  const trigger = page.locator('[data-trigger=gallery]');
  await trigger.click();
  await page.locator('[data-style=lotus]').click();
  await expect(trigger).toHaveAccessibleName(/Lotus/);
  const profile = page.getByRole('tab').nth(1);
  await profile.click();
  await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-surface', 'veined-paper');
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  enabled = false;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(profile).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-artwork=lotus]')).toBeAttached();
  enabled = true;
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(trigger).toHaveAccessibleName(/Lotus/);
});

test('live premium visuals require both the release decision and the account grant', async ({
  page,
}) => {
  let enabled = false;
  let granted = true;
  await currentTerms(page);
  await page.route(pattern('session/'), (route) =>
    respond(route, {
      ...memberSession('Member', { premium_styles: granted }),
      feature_flags: { tea_taster_probe: false, tasting_styles: true, premium_wheels: enabled },
    }),
  );
  await page.route(pattern('teas/**'), (route) =>
    respond(route, { count: 0, results: [], next: null, previous: null }),
  );
  await page.route(pattern('tea-types/'), (route) => respond(route, []));
  await page.goto('/new-degustation');
  const trigger = page.locator('[data-trigger=gallery]');
  const brush = page.locator('[data-style=brush]');
  async function refresh() {
    const response = page.waitForResponse(pattern('session/'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await response;
  }
  await trigger.click();
  await brush.click();
  await expect(page.getByRole('dialog').getByRole('tab', { name: 'Full wheel' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  enabled = true;
  await refresh();
  await trigger.click();
  await expect(brush).toHaveAttribute('aria-pressed', 'false');
  await brush.click();
  await expect(trigger).toHaveAccessibleName(/Brush wakes/);
  await expect(page.locator('svg[data-artwork=ink]').first()).toBeVisible();
  enabled = false;
  await refresh();
  // Revocation blocks another premium selection but the draft keeps its pinned artwork.
  await expect(trigger).toHaveAccessibleName(/Brush wakes/);
  await expect(page.locator('svg[data-artwork=ink]').first()).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  enabled = true;
  granted = false;
  await refresh();
  await trigger.click();
  await brush.click();
  await expect(page.getByRole('dialog').getByRole('tab', { name: 'Full wheel' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

async function inspectInkGroup(page, editable) {
  await page.setViewportSize({ width: 390, height: 844 });
  const band = page.locator('[data-ink-bands=compact] [role=button][aria-label^="Citrus"]');
  await band.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Citrus' });
  await expect(dialog.locator('[data-aroma]')).toHaveCount(4);

  if (editable) {
    const lemon = dialog.getByRole('button', { name: /Lemon/ });
    await expect(lemon).toHaveAttribute('aria-pressed', 'true');
    await lemon.press('2');
    await expect(lemon.locator('[data-intensity]')).toHaveText('2');
    await lemon.press('4');
    const other = dialog.getByRole('button', { name: 'Bergamot' });
    await other.click();
    await expect(other).toHaveAttribute('aria-pressed', 'true');
    await expect(dialog.getByRole('slider')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(other).toBeFocused();
  } else {
    await expect(dialog.getByRole('button')).toHaveCount(1);
    await expect(dialog.locator('[data-picked=true]')).toContainText('Intensity 4 of 5');
  }

  await page.keyboard.press('Escape');
  await expect(band).toBeFocused();

  if (editable) await page.getByRole('button', { name: /Remove Bergamot/ }).click();

  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
  await page.setViewportSize({ width: 1440, height: 950 });
  await expect(page.locator('[data-ink-bands=detail] [data-category]')).toHaveCount(32);
}

test('illustrated publications retain their measurements, artwork and sharing permissions', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1440, height: 950 });
  const { get, wheel } = await fixture(page);
  const designs = [
    ['ink-currents', 'ink', 7],
    ['ripple-pools', 'ripple', 8],
    ['mountain-fan', 'mountain', 9],
  ];
  const teaType = (await get('tea-types/'))[0].id;
  const current = await get('wheels/current/');
  expect(current.previews).toEqual([]);
  const lemon = wheel.root.children
    .flatMap((f) => f.children.flatMap((g) => g.children))
    .find((n) => n.en === 'Lemon');

  for (const [key, drawing, revision] of designs) {
    const option = current.alternatives.find((o) => o.key === key);
    expect(option).toMatchObject({ composition: 'TeaWheel', premium: true });
    const denied = await send(page, 'tastings/', 'POST', {
      wheel: option.id,
      draft_id: randomUUID(),
      inline: { name: 'Spring Mist', type: teaType },
      started_at: new Date().toISOString(),
      tracking: false,
      groups: [{ picks: [lemon.id] }],
    });
    expect(denied.status()).toBe(400);

    if (!premiumEnabled) continue;

    try {
      await grant(page);
      await page.goto('/new-degustation');
      await page.locator('[data-ring=outer][aria-label=Lemon]').press('4');
      await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
      await page.locator('[data-trigger=gallery]').click();
      await page.locator('[data-choose="' + key + '"]').press('Enter');
      const model = 'svg[data-artwork="' + drawing + '"] [data-ring=outer]';
      // A closing gallery also has the same 128 preview marks.
      await expect(page.getByRole('tabpanel').locator(model)).toHaveCount(128);
      await page.reload();
      await expect(page.locator(model)).toHaveCount(128);

      if (drawing === 'ink') await inspectInkGroup(page, true);

      await page.getByText('New tea', { exact: true }).click();
      await page.getByLabel('Tea name').fill('Spring ' + key + ' ' + Date.now());
      await page.getByLabel('Tea type').selectOption({ label: 'Green' });
      await page.getByText('Save tasting', { exact: true }).click();
      await expect(page).toHaveURL(/saved=/);
      const id = new URL(page.url()).searchParams.get('saved');
      const path = 'tastings/' + id + '/';
      const saved = await get(path);
      expect(saved.wheel).toMatchObject({ revision, id: option.id, edition: { key } });
      expect(saved.groups[0].intensities).toEqual({ [lemon.id]: 4 });
      const shared = await issue(page, path);
      revoke({ page });
      await page.goto('/tastings/' + id);
      const guest = await newPage({
        viewport: { width: 1440, height: 950 },
        reducedMotion: 'reduce',
      });
      try {
        await guest.goto(shared.path);

        for (const viewer of [page, guest]) {
          await expect(viewer.locator(model)).toHaveCount(128);
          await expect(viewer.locator('[data-trigger=gallery]')).toHaveCount(0);
          await expect(viewer.locator('.tray [data-intensity]')).toHaveText('4');

          if (drawing === 'ink') await inspectInkGroup(viewer, false);

          for (const [title, view] of [
            ['Taste profile', '2d'],
            ['Taste evolution 3D', '3d'],
          ]) {
            await viewer.getByRole('tab', { name: title, exact: true }).click();
            await expect(viewer.locator('[data-ready="' + view + '"]')).toHaveAttribute(
              'data-points',
              '1',
            );
          }
        }
      } finally {
        await guest.close();
      }
    } finally {
      revoke({ page });
    }
  }
});

test('Ink currents keeps strengths on their own infusion across compact and detailed views', async ({
  page,
}) => {
  test.skip(!process.env.MOCK_OAUTH);
  await page.setViewportSize({ width: 1440, height: 900 });
  await fixture(page);
  try {
    if (premiumEnabled) await grant(page);
    else await wheelDefault(page, 'ink-currents');

    await page.goto('/new-degustation');
    const picker = page.locator('[data-trigger=gallery]');

    if (premiumEnabled) {
      await picker.click();
      await page.locator('[data-choose=ink-currents]').press('Enter');
    }

    await expect(page.locator('[data-ink-bands=detail]')).toBeVisible();
    await expect(picker).toHaveCount(premiumEnabled ? 1 : 0);
    const detailedRose = page.getByRole('tabpanel').locator('[data-ring=outer][aria-label=Rose]');
    await detailedRose.press('Enter');
    const slider = page.getByRole('slider');
    await expect(slider).toBeFocused();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(slider).toHaveCount(0);
    const compactFlowers = page.locator('[data-ink-bands=compact] [aria-label^="Garden flowers"]');
    await expect(compactFlowers).toBeFocused();
    await compactFlowers.press('Enter');
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Rose' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /Remove Rose/ }).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(detailedRose).toBeVisible();
    await page.getByLabel('Track infusions').click();
    await expect(page.getByLabel('Track infusions')).toBeChecked();
    await detailedRose.press('3');
    await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
    const number = page.getByLabel('Infusion number');
    await number.fill('2');
    await number.press('Enter');
    await expect(page.getByText('Infusion 2 · current', { exact: true })).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    const flowers = page.locator('[data-ink-bands=compact] [aria-label^="Garden flowers"]');
    await expect(flowers).toHaveAccessibleName('Garden flowers');
    await flowers.press('Space');
    const rose = page.getByRole('dialog').getByRole('button', { name: 'Rose' });
    await expect(rose).toHaveAttribute('aria-pressed', 'false');
    await rose.press('5');
    await expect(page.getByRole('dialog').locator('[data-intensity]')).toHaveText('5');
    await page.keyboard.press('Escape');
    await expect(flowers).toBeFocused();
    // The phone tray collapses every infusion except the active one.
    const current = page.locator('.tray [aria-current=true] [data-intensity]');
    await expect(current).toHaveText('5');
    await page.reload();
    await expect(current).toHaveText('5');
    await flowers.press('Enter');
    await expect(page.getByRole('dialog').locator('[data-intensity]')).toHaveText('5');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('.tray [data-intensity]')).toHaveText(['3', '5']);
    await number.fill('1');
    await number.press('Enter');
    await expect(current).toHaveText('3');
    await page.setViewportSize({ width: 390, height: 844 });
    await flowers.press('Enter');
    await expect(page.getByRole('dialog').locator('[data-intensity]')).toHaveText('3');
  } finally {
    revoke({ page });
  }
});
