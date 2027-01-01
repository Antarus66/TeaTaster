const { enabled, grant, revoke } = require('#browser/profile/premium.js');
const { roomDefault, wheelDefault, issue, read } = require('#browser/shared/fixture.js');
const { endpoint } = require('#browser/shared/api/protocol.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { login } = require('#browser/shared/login.js');

test.skip(!process.env.MOCK_OAUTH);
test.afterEach(revoke);

const desktop = { width: 1440, height: 900 };
const compactDesktop = { width: 1280, height: 800 };
test.use({ reducedMotion: 'reduce', viewport: desktop });

const tab = (page, name) => page.getByRole('tab', { name, exact: true });
const pick = (page, name) => page.locator('[data-ring=outer][aria-label="' + name + '"]');

async function inspect(page, tracking, flowing, live = false) {
  const count = tracking ? (flowing ? 8 : 7) : 6;
  await tab(page, 'Taste profile').click();
  await expect(page.getByRole('button', { name: /^(Play|Pause)$/ })).toHaveCount(0);

  if (tracking) {
    await page
      .getByRole('button', { name: 'All', exact: true })
      .and(page.locator('[aria-pressed]'))
      .click();
  } else {
    await expect(page.getByText('0', { exact: true })).toHaveCount(0);
  }

  const plan = page.locator('[data-ready="2d"]');
  await expect(plan).toHaveAttribute('data-points', String(count));
  const table = page.getByRole('table');
  await expect(table).toBeVisible();
  const names = await table
    .locator('button[aria-label*="Intensity"]')
    .evaluateAll((cells) => cells.map((c) => c.getAttribute('aria-label')).sort());
  expect(names).toHaveLength(count);
  expect(names.filter((n) => n.includes('Intensity unset'))).toHaveLength(tracking ? 2 : 6);

  if (tracking) {
    for (const n of [1, 2, 3, 4, 5]) {
      expect(names.some((name) => name.includes('Intensity ' + n + ' of 5'))).toBeTruthy();
    }

    await expect(table.getByRole('button', { name: 'Infusion 2', exact: true })).toHaveCount(0);
  }

  if (flowing && !enabled) {
    // The disabled release uses Shino, whose glaze is loaded after initial paint.
    await expect(plan).toHaveAttribute('data-surface', 'painted-petals');
  }

  await page.evaluate(() => document.fonts.ready);
  // Compare actual rendered marks at the same viewport and camera, independently
  // of private header and footer actions or the presentation of the tea name.
  const snapshot = () =>
    page.locator('[data-ready] canvas[role=img]').evaluate((canvas) => canvas.toDataURL());
  const flat = await snapshot();
  await tab(page, 'Taste evolution 3D').click();
  await expect(page.getByRole('button', { name: /^(Play|Pause)$/ })).toHaveCount(0);
  await expect(page.locator('[data-ready="3d"]')).toHaveAttribute('data-points', String(count));
  const shino = flowing && !enabled;
  await expect(page.getByRole('checkbox', { name: 'Names', exact: true })).toBeChecked();

  if (shino) {
    await expect(page.locator('[data-ready="3d"]')).toHaveAttribute(
      'data-surface',
      'kiln-freckles',
    );
  }

  const stage = page.locator('[data-ready="3d"]');
  const guidance = stage.locator('[role=status]');

  if (live && !tracking) {
    await expect(guidance).toHaveText('Track infusions to see taste evolution in 3D.');
  } else {
    await expect(guidance).toHaveCount(0);
  }

  // At the default angle, the wheel center sits above the stage midpoint for
  // a grounded session and below it for the raised, saved session.
  if (!tracking) {
    const wheel = await stage.locator('[data-projection=true]').boundingBox();
    const bounds = await stage.boundingBox();
    const offset = wheel.y + wheel.height / 2 - (bounds.y + bounds.height / 2);
    expect(offset < 0).toBe(live);
  }

  const tower = await snapshot();
  await expect(stage).toHaveAttribute('data-links', '0');
  let traced;

  if (tracking) {
    const row = table.getByRole('row').filter({ hasText: 'Lemon' });
    await row.locator('th button').click();
    await expect(stage).toHaveAttribute('data-links', flowing ? '1' : '0');
    traced = await snapshot();
    await row.locator('td button').first().click();
    await expect(stage).toHaveAttribute('data-links', '0');
    await page
      .getByRole('button', { name: 'All', exact: true })
      .and(page.locator('[aria-pressed]'))
      .click();
    await expect(page.locator('tr[data-trace=true]')).toHaveCount(0);
  }

  const layer = page.locator('[data-ready="3d"] canvas[aria-hidden=true]');
  const glazed = await page.locator('[data-ready="3d"] svg[data-flowing=true]').count();
  await expect(layer).toHaveCount(glazed);
  const composite = glazed
    ? await layer.evaluate((canvas) => {
        const image = document.createElement('canvas');
        image.width = canvas.width;
        image.height = canvas.height;
        const context = image.getContext('2d');
        context.drawImage(canvas, 0, 0);
        const pixels = context.getImageData(0, 0, image.width, image.height);

        if (!pixels.data.some((value, i) => i % 4 === 3 && value > 0)) {
          throw Error('Blank glazed surface');
        }

        context.drawImage(
          canvas.parentElement.querySelector('canvas[role=img]'),
          0,
          0,
          image.width,
          image.height,
        );
        return image.toDataURL();
      })
    : undefined;
  expect(flat === tower).toBe(false);
  await tab(page, 'Full wheel').click();

  return { flat, tower, composite, names, traced };
}

for (const { tracking, flowing } of [
  { tracking: true, flowing: false },
  { tracking: false, flowing: false },
  { tracking: true, flowing: true },
  { tracking: false, flowing: true },
]) {
  test(
    'the same tea keeps its measured profile through save, reopen and sharing · ' +
      (tracking ? 'tracked' : 'session') +
      (flowing ? ' · Flowing hues' : ''),
    async ({ page, newPage }) => {
      test.setTimeout(60000);
      // Use the same desktop canvas for all four software-rendered Shino comparisons.
      const shino = flowing && !enabled;
      const viewport = shino ? compactDesktop : desktop;

      if (shino) await page.setViewportSize(viewport);

      if (!flowing) await roomDefault(page);
      else if (enabled) await wheelDefault(page, 'minimal');

      await page.goto('/new-degustation');
      await login(page);

      if (flowing) await grant(page);

      const toggle = page.getByLabel('Track infusions');
      await toggle.click();
      await expect(toggle).toBeChecked();
      const aromas = [
        'Lemon',
        'Rose',
        'Jasmine',
        flowing ? 'Peach' : 'Fig',
        'Light honey',
        'Dark honey',
      ];

      for (const [index, aroma] of aromas.entries()) {
        await pick(page, aroma).press(String(Math.min(index + 1, 5)));
        await expect(page.locator('.tray [data-intensity]')).toHaveCount(index + 1);
      }

      await pick(page, 'Dark honey').press('0');
      await expect(page.locator('.tray [data-intensity]')).toHaveCount(5);
      const ids = await Promise.all(aromas.map((name) => pick(page, name).getAttribute('data-id')));

      if (tracking) {
        const step = page.getByLabel('Infusion number');
        await step.fill('3');
        await step.press('Enter');
        await expect(step).toHaveValue('3');
        await expect(page.locator('.tray [aria-current=true]')).toContainText('Infusion 3');
        await pick(page, 'Lemon').press('Enter');
        await expect(page.getByLabel('Remove Lemon · Infusion 3', { exact: true })).toBeVisible();

        // Keep the 1–3 gap and add an actual 3–4 ribbon for the composite comparison.
        if (flowing) {
          await step.fill('4');
          await step.press('Enter');
          await expect(step).toHaveValue('4');
          await pick(page, 'Lemon').press('3');
        }
      } else {
        await toggle.click();
        await expect(toggle).not.toBeChecked();
        await expect(page.locator('.tray [data-intensity]')).toHaveCount(0);
      }

      await page.getByText('New tea', { exact: true }).click();
      await page.getByLabel('Tea name').fill('Profile ' + Date.now());
      await page.getByLabel('Tea type').selectOption({ label: 'Green' });
      const before = await inspect(page, tracking, flowing, true);
      const sent = page.waitForRequest(
        (r) => r.method() === 'POST' && r.url().endsWith(endpoint('tastings/')),
      );
      await page.getByText('Save tasting', { exact: true }).click();
      const { groups } = (await sent).postDataJSON();
      expect(groups.map((g) => g.number)).toEqual(
        tracking ? (flowing ? [1, 3, 4] : [1, 3]) : [undefined],
      );
      expect(groups[0].intensities).toEqual(
        tracking ? Object.fromEntries(ids.slice(0, 5).map((id, i) => [id, i + 1])) : undefined,
      );

      if (tracking) expect(groups[1].intensities).toBeUndefined();

      if (tracking && flowing) expect(groups[2].intensities).toEqual({ [ids[0]]: 3 });

      await expect(page).toHaveURL(/saved=/);
      const id = new URL(page.url()).searchParams.get('saved');
      // Only untracked live 3D has a different placement. All saved viewers
      // must agree with the first owner render, including after reload.
      let expectedTower = tracking ? before.tower : undefined;
      let expectedComposite = tracking ? before.composite : undefined;
      const compare = async (viewer) => {
        if (flowing) {
          await expect(
            viewer.locator(
              enabled
                ? 'svg[data-flowing=true] [data-ring]'
                : 'svg[data-artwork=shino] [data-ring]',
            ),
          ).toHaveCount(128);
        }

        const views = await inspect(viewer, tracking, flowing);
        expect(views.names).toEqual(before.names);
        expect(views.traced === before.traced, 'pinned trace pixels match').toBe(true);
        expect(views.flat === before.flat, 'plan pixels match').toBe(true);

        if (expectedTower === undefined) {
          expect(views.tower === before.tower, 'saved session is raised').toBe(false);
          expectedTower = views.tower;
          expectedComposite = views.composite;
        } else {
          expect(views.tower === expectedTower, 'tower pixels match').toBe(true);
          expect(views.composite === expectedComposite, 'glazed material and marks match').toBe(
            true,
          );
        }
      };
      await page.goto('/tastings/' + id);
      await compare(page);
      await page.reload();
      await compare(page);
      await page.getByText('Privacy', { exact: true }).click();
      await page.getByText('Create new link').click();
      const url = await page.getByLabel('Public link').inputValue();
      const guest = await newPage({
        viewport,
        reducedMotion: 'reduce',
      });
      try {
        await guest.goto(url);
        await compare(guest);
      } finally {
        await guest.close();
      }
    },
  );
}

test('Ripple pools retains a repeated aroma in live, saved and shared 3D views', async ({
  page,
  newPage,
}) => {
  await page.goto('/new-degustation');
  await login(page);
  const picker = page.locator('[data-trigger=gallery]');

  if (!enabled) {
    await expect(page.getByRole('tab', { name: 'Full wheel' })).toBeVisible();
    await expect(picker).toHaveCount(0);
    await expect(page.locator('[data-artwork=ripple]')).toHaveCount(0);
    return;
  }

  await grant(page);
  await page.reload();
  await picker.click();
  await page.locator('[data-choose=ripple-pools]').click();
  await expect(page.getByLabel('Full wheel').locator('[data-artwork=ripple]')).toBeVisible();
  await page.getByLabel('Track infusions').click();
  await expect(page.getByText('Infusion 1 · current', { exact: true })).toBeVisible();
  const lemon = page.locator('[data-ring=outer][aria-label=Lemon]');
  await lemon.press('2');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('2');
  const infusion = page.getByLabel('Infusion number');
  await infusion.fill('2');
  await infusion.press('Enter');
  await expect(page.getByText('Infusion 2 · current', { exact: true })).toBeVisible();
  await lemon.press('5');
  await expect(page.locator('.tray [data-intensity]')).toHaveText(['2', '5']);

  async function inspect(viewer) {
    await viewer.getByRole('tab', { name: 'Taste evolution 3D' }).click();
    const stage = viewer.locator('[data-ready="3d"]');
    await viewer.getByRole('combobox', { name: 'Trace an aroma' }).selectOption({ label: 'Lemon' });
    await expect(stage).toHaveAttribute('data-links', '1');
    await expect(stage).toHaveAttribute('data-points', '2');
    await stage.locator('canvas[role=img]').press('ArrowRight');
    await viewer.getByRole('tab', { name: 'Full wheel' }).click();
  }

  await inspect(page);
  await page.getByText('New tea', { exact: true }).click();
  await page.getByLabel('Tea name').fill('Ripple pools ' + Date.now());
  await page.getByLabel('Tea type').selectOption({ label: 'Green' });
  await page.getByText('Save tasting', { exact: true }).click();
  await expect(page).toHaveURL(/saved=/);
  const id = new URL(page.url()).searchParams.get('saved');
  const detail = 'tastings/' + id + '/';
  expect((await read(page, detail)).wheel.edition.key).toBe('ripple-pools');
  await page.goto('/tastings/' + id);
  await inspect(page);
  const share = await issue(page, detail);
  const visitor = await newPage();
  await visitor.goto(share.path);
  await inspect(visitor);
  await visitor.close();
});
