const { roomDefault, wheelDefault } = require('#browser/shared/fixture.js');
const { test, expect } = require('#browser/shared/api/traffic.js');

test.use({ viewport: { width: 375, height: 720 } });

async function startTracking(page) {
  await page.getByText('Track infusions').click();
  // Enabling tracking replaces the wheel when the first infusion becomes active.
  await expect(page.getByRole('button', { name: '1', exact: true, pressed: true })).toBeVisible();
}

test('staged matrix, cancel, corrections and re-enable', async ({ page }) => {
  await wheelDefault(page, 'minimal');
  await page.goto('/new-degustation');
  const track = page.getByText('Track infusions');
  await page.locator('[data-tier=family][aria-label="Bright fruit"]').press('Enter');
  const lemon = page.getByRole('button', { name: 'Lemon', exact: true });
  await lemon.press('Enter');
  await page.getByRole('slider').press('Escape');
  await track.click();
  await page.getByLabel('Lemon 3', { exact: true }).check();
  await page.getByText('Cancel').click();
  await expect(page.getByLabel('Track infusions')).not.toBeChecked();
  await track.click();
  await expect(page.getByLabel('Lemon 3', { exact: true })).not.toBeChecked();
  await page.getByLabel('Lemon 1', { exact: true }).check();
  await page.getByText('Confirm').click();
  await expect(page.getByText('Edit infusions')).toHaveCount(0);
  await page.getByRole('button', { name: '3', exact: true }).click();
  await lemon.press('Enter');
  await expect(page.getByLabel('Remove Lemon · Infusion 3')).toBeVisible();
  await page.getByText('Infusion', { exact: true }).click();
  await track.click();
  await page.locator('[data-tier=family][aria-label="Ripe fruit"]').press('Enter');
  await page.getByRole('button', { name: 'Raspberry', exact: true }).press('Enter');
  await expect(page.getByLabel('Remove Raspberry', { exact: true })).toBeVisible();
  await expect(page.locator('[data-tier=group] circle')).toHaveCount(2);
  await page.reload();
  await track.click();
  const matrix = page.getByRole('dialog');
  const first = matrix.getByRole('button', { name: '1–5', exact: true });
  const last = matrix.getByRole('button', { name: '16–20', exact: true });
  await expect(matrix).not.toContainText('Lemon');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(matrix.locator('thead').getByRole('checkbox')).toHaveCount(5);
  await expect(matrix.locator('tbody').getByRole('checkbox')).toHaveCount(5);
  await expect(matrix.getByRole('button', { name: 'Confirm' })).toBeDisabled();
  await last.press('Enter');
  await page.getByLabel('Raspberry 19').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(page.getByLabel('Raspberry 20')).toBeChecked();
  await page.getByText('Confirm').click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  for (const number of [1, 20]) {
    const disclosure = page.locator('.tray').getByRole('button', {
      name: 'Infusion ' + number,
      exact: true,
    });
    await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    await disclosure.click();
    await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
  }

  for (const name of ['Raspberry · Infusion 20', 'Lemon · Infusion 1', 'Lemon · Infusion 3']) {
    await expect(page.getByLabel('Remove ' + name, { exact: true })).toBeVisible();
  }
});

test('column edits on resume preserve hidden picks, strengths and the current infusion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await roomDefault(page);
  await page.goto('/new-degustation');
  const track = page.getByLabel('Track infusions');
  const number = page.getByLabel('Infusion number');
  const leaf = (name) =>
    page.locator('[data-ring=outer]').and(page.getByLabel(name, { exact: true }));
  const guest = () => page.evaluate(() => JSON.parse(localStorage['tea.drafts']).slots.guest[0]);
  await track.click();
  await expect(number).toHaveValue('1');
  await leaf('Lemon').press('4');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
  await number.fill('3');
  await number.press('Enter');
  await expect(page.locator('.tray [aria-current=true]')).toContainText('Infusion 3');
  await leaf('Lemon').press('Enter');
  await expect(page.getByLabel('Remove Lemon · Infusion 3')).toBeVisible();
  await track.click();
  await expect(track).not.toBeChecked();
  await leaf('Rose').press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  await leaf('Raspberry').press('Enter');
  await expect(page.getByLabel('Remove Raspberry', { exact: true })).toBeVisible();
  const before = await guest();
  const [lemon] = Object.keys(before.intensities[1]);
  const [rose] = Object.keys(before.intensities[0]);
  const dialog = page.getByRole('dialog');
  const first = dialog.locator('thead').getByRole('checkbox').first();
  const remove = dialog.getByRole('button', { name: 'Remove Raspberry from all infusions' });

  for (const dismiss of ['Cancel', 'Escape', 'backdrop']) {
    await track.click();
    await expect(first).toHaveAccessibleName(/Infusion 1 · 0 of 2 selected/);
    await dialog.locator('thead').getByText('1', { exact: true }).click();
    await expect(dialog.locator('tbody input:checked')).toHaveCount(2);
    await remove.click();

    if (dismiss === 'Cancel') {
      await dialog.getByRole('button', { name: 'Cancel' }).click();
    } else if (dismiss === 'Escape') {
      await page.keyboard.press('Escape');
    } else {
      await page.mouse.click(10, 10);
    }

    await expect(dialog).toBeHidden();
    await expect(track).not.toBeChecked();
    expect(await guest()).toEqual(before);
  }

  await track.click();
  await expect(dialog.getByRole('rowheader')).toHaveCount(2);
  await dialog.getByLabel('Rose 1', { exact: true }).check();
  await expect(first).toBeChecked({ indeterminate: true });
  await first.press('Space');
  await expect(first).toBeChecked();
  await expect(first).toBeFocused();
  await first.press('Enter');
  await expect(dialog.locator('tbody input:checked')).toHaveCount(0);
  const confirm = dialog.getByRole('button', { name: 'Confirm' });
  await expect(confirm).toBeDisabled();
  await first.check();
  await dialog.getByLabel('Raspberry 1', { exact: true }).uncheck();
  await expect(first).toBeChecked({ indeterminate: true });
  await remove.click();
  await expect(first).toBeChecked();
  await dialog.getByRole('button', { name: '16–20', exact: true }).click();
  await dialog.getByRole('checkbox', { name: /^Infusion 20 ·/ }).check();
  expect(await guest()).toEqual(before);
  await confirm.click();
  await expect(number).toHaveValue('3');
  await expect(page.getByLabel('Remove Rose · Infusion 20')).toBeVisible();
  await page.reload();
  await expect(number).toHaveValue('3');
  const saved = await guest();
  expect(saved.picks).toEqual({ [lemon]: [1, 3], [rose]: [1, 20] });
  expect(saved.intensities).toEqual({ 0: { [rose]: 3 }, 1: { [lemon]: 4 } });
  await expect(page.locator('.tray [data-intensity]')).toHaveText('4');
});

test('matrix removal across ranges is reversible until confirmation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/new-degustation');
  const tracking = page.getByLabel('Track infusions');

  for (const name of ['Lemon', 'Raspberry']) {
    const leaf = page.locator('[data-ring=outer]').and(page.getByLabel(name, { exact: true }));
    await leaf.press('Enter');
    await expect(leaf).toHaveAttribute('aria-pressed', 'true');
  }

  const matrix = page.getByRole('dialog', { name: 'Assign infusions' });
  const last = matrix.getByRole('button', { name: '16–20', exact: true });
  const confirm = matrix.getByRole('button', { name: 'Confirm' });
  const remove = matrix.getByRole('button', { name: 'Remove Lemon from all infusions' });
  const lemon = matrix.getByLabel('Lemon 17', { exact: true });
  const raspberry = matrix.getByLabel('Raspberry 20', { exact: true });
  await tracking.click();
  const hint = matrix.getByRole('status');
  const notice = page.getByText('The draft stays on this device.', { exact: true });
  await expect(hint).toHaveCSS('color', await notice.evaluate((el) => getComputedStyle(el).color));
  await expect(matrix.getByText('Choose an infusion', { exact: true })).toBeHidden();
  await expect(matrix.getByRole('rowheader', { description: 'Choose an infusion' })).toHaveCount(2);
  await expect(last).toHaveCSS('min-height', '44px');
  await last.click();
  await lemon.hover();
  await expect(lemon).toHaveCSS('cursor', 'pointer');
  await expect(lemon).not.toBeChecked();
  await lemon.check();

  await expect(lemon).toBeChecked();
  await expect(last).toHaveAccessibleDescription('Has picks');
  await remove.click();
  await expect(last).toHaveAccessibleDescription('');
  await expect(
    matrix.getByRole('button', { name: 'Remove Raspberry from all infusions' }),
  ).toBeFocused();
  await raspberry.check();
  await page.keyboard.press('Escape');
  await expect(tracking).toBeFocused();

  await tracking.click();
  await last.click();
  await expect(lemon).not.toBeChecked();
  await expect(raspberry).not.toBeChecked();
  await raspberry.check();
  await remove.click();
  await confirm.click();
  await expect(page.getByLabel('Remove Raspberry · Infusion 20', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Remove Lemon · Infusion 1', { exact: true })).toHaveCount(0);
  await page.reload();
  await expect(tracking).toBeChecked();
  await expect(page.getByLabel('Remove Raspberry · Infusion 20', { exact: true })).toBeVisible();
  await expect(page.locator('.tray')).not.toContainText('Lemon');
});

test('switch infusions from the tray background while chips only remove picks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await roomDefault(page);
  await page.goto('/new-degustation');
  await page.getByLabel('Track infusions').click();
  const number = page.getByLabel('Infusion number');
  await expect(number).toHaveValue('1');
  const lemon = page.locator('[data-ring=outer][aria-label=Lemon]');
  const rose = page.locator('[data-ring=outer][aria-label=Rose]');
  const tray = page.locator('.tray');
  const active = tray.locator('[aria-current=true]');
  await lemon.press('Enter');
  await expect(active).toContainText('Lemon');
  await page.getByLabel('Next infusion').click();
  await expect(active).toContainText('Infusion 2');
  await rose.press('Enter');
  await expect(active).toContainText('Rose');

  // Hit the empty space beside the chip, inside the chip list.
  const list = await tray.locator('.chips').first().boundingBox();
  await page.mouse.click(list.x + 4, list.y + list.height / 2);
  await expect(number).toHaveValue('1');
  await expect(active).toContainText('Infusion 1');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await expect(rose).toHaveAttribute('aria-pressed', 'false');
  await expect(tray.locator('.pill')).toHaveCount(2);
  await tray.getByRole('button', { name: 'Switch to infusion 2' }).press('Space');
  await expect(active).toContainText('Infusion 2');
  await expect(active).toBeFocused();
  await tray.getByText('Lemon', { exact: true }).click();
  await expect(tray.locator('.pill')).toHaveCount(1);
  await expect(number).toHaveValue('2');
  await expect(rose).toHaveAttribute('aria-pressed', 'true');
});

test('repeat, toggle and remove a different infusion in a fixed tray', async ({ page }) => {
  await wheelDefault(page, 'minimal');
  await page.goto('/new-degustation');
  await startTracking(page);
  await page.locator('[data-tier=group][aria-label=Citrus]').press('Enter');
  const pick = () => page.getByRole('button', { name: 'Lemon', exact: true }).press('Enter');
  await pick();
  await page.getByText('Infusion', { exact: true }).click();
  const input = page.getByLabel('Infusion number');
  await input.fill('3');
  await input.press('Enter');
  await pick();
  const current = page.getByLabel('Remove Lemon · Infusion 3', { exact: true });
  await expect(current).toBeVisible();
  await page.getByRole('slider').press('Escape');
  await pick();
  await expect(page.getByRole('slider')).toBeVisible();
  await expect(current).toBeVisible();
  await page.getByRole('slider').press('Escape');
  await page.locator('.tray .disclose').click();
  await page.getByLabel('Remove Lemon · Infusion 1', { exact: true }).click();
  await expect(page.getByLabel('Remove Lemon · Infusion 3', { exact: true })).toBeVisible();
  // Fill the tray on a wide wheel and return to the same draft on the phone.
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.locator('[data-ring]')).toHaveCount(128);
  await page
    .locator('[data-ring][data-selected=false]')
    .evaluateAll((nodes) =>
      nodes
        .slice(15, 55)
        .forEach((n) => n.dispatchEvent(new MouseEvent('click', { bubbles: true }))),
    );
  await expect(page.locator('[data-ring][data-selected=true]')).toHaveCount(41);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 375, height: 720 });
  await expect(page.locator('[data-tier=group] circle')).toHaveCount(41);
  const tray = page.locator('.tray');
  await expect
    .poll(() =>
      tray.evaluate(
        (el) =>
          el.scrollHeight > el.clientHeight &&
          el.getBoundingClientRect().bottom <= innerHeight &&
          el.getBoundingClientRect().top >=
            document.querySelector('svg[aria-label="Aroma wheel"]').getBoundingClientRect().bottom,
      ),
    )
    .toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect
    .poll(() =>
      tray.evaluate(
        (el) =>
          el.scrollHeight > el.clientHeight &&
          el.getBoundingClientRect().bottom <= innerHeight &&
          el.getBoundingClientRect().left >=
            document.querySelector('svg[aria-label="Aroma wheel"]').getBoundingClientRect().right,
      ),
    )
    .toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(720);
});

test('live markers follow number without losing focus', async ({ page }) => {
  await wheelDefault(page, 'minimal');
  await page.goto('/new-degustation');
  await startTracking(page);
  const svg = page.locator('svg[aria-label="Aroma wheel"]');
  await svg.getByLabel('Bright fruit', { exact: true }).dispatchEvent('click');
  await expect(svg.locator('[data-category][tabindex]')).toHaveCount(16);
  const lemon = page.getByRole('button', { name: 'Lemon', exact: true });
  await lemon.press('Enter');
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await page.getByText('Infusion', { exact: true }).click();
  await page.getByLabel('Next infusion').click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('Previous infusion').click();
  await page.getByLabel('Remove Lemon · Infusion 1', { exact: true }).click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'false');
  await expect(svg.locator(':scope > g[transform*="scale"]')).toHaveCount(0);
});
