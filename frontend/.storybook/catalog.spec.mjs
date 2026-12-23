import { serveCatalog } from './static.mjs';
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { missingStories } from './coverage.mjs';

const root = resolve('storybook-static');
const entries = Object.values(JSON.parse(readFileSync(resolve(root, 'index.json'))).entries).filter(
  (e) => e.type === 'story',
);

test('public visual exports have indexed component stories', () => {
  expect(entries.length).toBeGreaterThan(0);
  expect(missingStories(entries), 'Missing production references').toEqual([]);
  expect(
    missingStories(entries, resolve('design-system/overlays.tsx')),
    'Missing overlay references',
  ).toEqual([]);
});

async function violations(page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
}

test('guardrails detect missing components and unnamed controls', async ({ page }) => {
  expect(missingStories([])).toContain('Button');
  await page.setContent(
    '<html lang="en"><title>Control</title><body><button></button></body></html>',
  );
  expect((await violations(page)).map(([id]) => id)).toContain('button-name');
  await page.locator('button').evaluate((el) => (el.textContent = 'Save'));
  expect(await violations(page)).toEqual([]);
});

test.beforeEach(serveCatalog);
for (const story of entries) {
  test(story.title + ' / ' + story.name, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.goto('http://catalog.local/iframe.html?viewMode=story&id=' + story.id);
    await expect(page.locator('#storybook-root')).toBeVisible();
    await expect(page.locator('.sb-show-errordisplay')).toHaveCount(0);
    // Measure contrast after the profile's entrance fade has completed.
    if (story.id === 'pages-history--profile') {
      await expect(page.locator('.account')).toHaveCSS('opacity', '1');
    }
    // The assignment stories open a dialog from their play function.
    if (story.id.startsWith('pages-live-tasting-assign-infusions--')) {
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('..')).toHaveCSS('opacity', '1');
    }
    expect(await violations(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('same fixture switches from English desktop to Ukrainian phone', async ({ page }) => {
  for (const [locale, width, height, label] of [
    ['en', 1440, 900, 'Tasting details'],
    ['ua', 390, 844, 'Деталі дегустації'],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--palette&globals=locale:' +
        locale,
    );
    await expect(page.getByText(label, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('tea.drafts'))).toBeNull();
  }
});

async function openTasting(page, story) {
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=pages-' + story);
  await expect(page.locator('[data-aroma-wheel]')).toBeVisible();
}

test('phone guest and pending drafts retain their distinct footer actions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openTasting(page, 'live-tasting--guest');
  await expect(page.getByRole('button', { name: 'Sign in to save' })).toBeInViewport();
  await page.locator('.switch').click();
  await expect(page.locator('#tea-choice')).toHaveCount(0);
  await expect(page.locator('.tray')).toBeHidden();

  await openTasting(page, 'live-tasting--pending');
  await expect(page.locator('#tea-choice')).toBeDisabled();
  await expect(page.locator('.switch')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Retry save' })).toBeInViewport();
});

test('empty and untracked trays keep their selection and removal behavior', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTasting(page, 'selections--empty');
  const save = page.getByRole('button', { name: 'Save tasting' });
  const tray = page.locator('.tray');
  await expect(save).toBeDisabled();
  await expect(tray.locator('[aria-current=true]')).toContainText('Tap a flavor');
  await page.locator('[data-id=rose]').press('Enter');
  await expect(save).toBeEnabled();
  await page.getByRole('button', { name: 'Next infusion' }).click();
  await expect(tray.locator('[aria-current=true]')).toContainText('Infusion 2');
  await tray.getByRole('button', { name: 'Remove Rose · Infusion 1' }).press('Enter');
  await expect(tray).toBeFocused();
  await expect(save).toBeDisabled();

  await openTasting(page, 'selections--untracked');
  await expect(page.getByLabel('Track infusions')).not.toBeChecked();
  await expect(tray.locator('.group')).toHaveCount(0);
  await tray.getByRole('button', { name: 'Remove Lemon', exact: true }).press('Enter');
  await expect(page.locator('[data-id=lemon]')).toHaveAttribute('aria-pressed', 'false');
  await expect(tray.locator('button:focus')).toHaveCount(1);
});

test('the landscape collapses without adding scroll distance above Save', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 725 });
  await openTasting(page, 'live-tasting--hanging-scrolls');
  await page.evaluate(() => document.fonts.ready);
  const details = page.locator('.details');
  expect(await details.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
  await expect(page.getByRole('button', { name: 'Save tasting' })).toBeInViewport({ ratio: 1 });
});

test('assignment survives rotation and returns focus to the relocated control', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTasting(page, 'selections--unnumbered');
  const track = page.getByLabel('Track infusions');
  await track.click();
  const cell = page.getByLabel('Lemon 3', { exact: true });
  await cell.check();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.picks input[type=checkbox]')).toHaveCount(1);
  await expect(cell).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(track).toBeFocused();
  await track.click();
  await expect(cell).not.toBeChecked();
  await cell.check();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.details input[type=checkbox]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(track).toBeFocused();
  await expect(page.getByRole('button', { name: 'Remove Lemon · Infusion 3' })).toBeVisible();
});

test('both crowded panels scroll independently with tracking in Details', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTasting(page, 'selections--overflow');
  const wheel = page.locator('[data-aroma-wheel]');
  const tracking = page.getByLabel('Track infusions');
  const trackingBox = await tracking.boundingBox();
  const last = page.locator('.tray button').last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  expect(await tracking.boundingBox()).toEqual(trackingBox);
  await page.getByRole('button', { name: 'New tea' }).click();
  await page.getByRole('button', { name: 'Save tasting' }).click();
  const name = page.getByLabel('Tea name');
  await expect(name).toBeFocused();
  await expect(name).toBeInViewport({ ratio: 1 });
  await expect(last).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.details').getByLabel('Track infusions')).toBeVisible();
  expect(await wheel.boundingBox()).toEqual({ x: 300, y: 54, width: 840, height: 840 });
});

test('board 9 fits, fields edit, removals reset, and Escape restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 3200 });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=foundations-tokens--overview',
  );
  const board = page.getByRole('main');
  await expect(board).toBeVisible();
  expect(await board.boundingBox()).toMatchObject({ width: 1440, height: 3200 });
  const field = page.getByLabel('Tea name');
  await field.fill('Lishan');
  await expect(field).toHaveValue('Lishan');
  await page.getByRole('button', { name: 'Remove Berries' }).click();
  await page.getByRole('button', { name: 'Restore', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Remove Berries' })).toBeVisible();
  const menu = page.getByRole('button', { name: 'Open menu', expanded: false });
  await menu.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});
test('keyboard focus and pointer hover use production states', async ({ page }) => {
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=atoms--button');
  const save = page.getByRole('button', { name: 'Save' }).first();
  await expect(save).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(save).toBeFocused();
  await expect(save).toHaveCSS('outline-style', 'solid');
  await save.hover();
  await expect(save).not.toHaveCSS('box-shadow', 'none');
});

for (const story of ['flavor-chip', 'wrapped-flavor-chip', 'filter-chip']) {
  test(story + ' has one centered removal action', async ({ page }) => {
    await page.goto('http://catalog.local/iframe.html?viewMode=story&id=molecules--' + story);
    const action = page.getByRole('button', { name: /^Remove / });
    await expect(action).toBeVisible();
    await expect(action).toHaveAccessibleName(await action.getAttribute('title'));
    const face = action.locator(':scope > span');
    const icon = action.locator('svg');
    const box = await face.boundingBox();
    if (story === 'wrapped-flavor-chip') expect(box.height).toBeGreaterThan(26);
    else expect(box.height).toBe(26);
    const centered = async () => {
      const mark = await icon.boundingBox();
      expect(mark.y + mark.height / 2).toBeCloseTo(box.y + box.height / 2, 1);
      expect(await face.boundingBox()).toEqual(box);
    };
    await centered();
    await icon.hover();
    await centered();
    await expect(action).toHaveCSS('cursor', 'pointer');
    await expect(face).toHaveCSS(
      'border-top-color',
      await face.evaluate((el) => getComputedStyle(el).color),
    );
    const restore = page.getByRole('button', { name: 'Restore' });
    for (const target of [face.locator('span'), icon]) {
      await target.click();
      await restore.click();
    }
    await face.click({ position: { x: 2, y: 12 } });
    await restore.click();
    for (const key of ['Enter', 'Space']) {
      await action.press(key);
      await restore.click();
    }
  });
}
