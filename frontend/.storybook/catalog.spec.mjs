import { expect, test } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { serveCatalog } from '#storybook/static.mjs';
import { missingStories } from '#storybook/coverage.mjs';

const root = resolve('storybook-static');

const entries = Object.values(JSON.parse(readFileSync(resolve(root, 'index.json'))).entries).filter(
  (e) => e.type === 'story',
);

test('public visual exports have indexed component stories', () => {
  expect(entries.length).toBeGreaterThan(0);
  expect(missingStories(entries), 'Missing production references').toEqual([]);
  expect(
    missingStories(entries, resolve('src/design-system/overlays.tsx')),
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

    // The provider stories move focus while the previous tooltip fades out.
    if (story.id.startsWith('molecules-provider-actions--')) {
      const tooltips = page.getByRole('tooltip');
      await expect(page.getByRole('status')).toHaveText('github');
      await expect(tooltips.filter({ hasText: 'GitHub' })).toBeVisible();
      await expect(tooltips).toHaveCount(1);
      await expect(tooltips.locator(':scope > *')).toHaveCSS('opacity', '1');
    }

    // Measure contrast after the profile's entrance fade has completed.
    if (story.id === 'pages-history--profile') {
      await expect(page.locator('.account')).toHaveCSS('opacity', '1');
    }

    // Opening the print and fading in the gallery happen after the root is visible.
    // Scan the selected sample in its settled state, not the underlying wheel.
    if (story.id === 'pages-tasting-wheels--preview-only') {
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('tab', { name: 'Full wheel' })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(dialog.locator('..')).toHaveCSS('opacity', '1');
    }

    // The assignment stories open a dialog from their play function.
    if (
      story.id.startsWith('pages-live-tasting-assign-infusions--') ||
      story.id === 'pages-live-tasting--czech-assignment' ||
      story.id === 'organisms-aroma-circle-ink-currents--garden-flowers'
    ) {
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
  const provider = page.getByRole('button', { name: 'Sign in with Google' });
  await expect(provider).toBeHidden();
  await page.locator('.switch').click();
  await expect(provider).toBeInViewport();
  await expect(page.locator('#tea-choice')).toHaveCount(0);
  await expect(page.locator('.tray')).toBeHidden();

  await openTasting(page, 'live-tasting--pending');
  await expect(page.locator('#tea-choice')).toBeDisabled();
  await expect(page.locator('[data-landscape]')).toHaveCount(0);
  await expect(page.locator('button[form=save-tasting]')).toHaveJSProperty('type', 'submit');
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
  await expect(tray.locator('[data-landscape=valley]')).toBeVisible();
  await expect(save).toBeDisabled();

  await openTasting(page, 'selections--untracked');
  await expect(page.getByLabel('Track infusions')).not.toBeChecked();
  await expect(tray.locator('.group')).toHaveCount(0);
  await tray.getByRole('button', { name: 'Remove Lemon', exact: true }).press('Enter');
  await expect(page.locator('[data-id=lemon]')).toHaveAttribute('aria-pressed', 'false');
  await expect(tray.locator('button:focus')).toHaveCount(1);
});

test('wide details balance the tracking divider and leave Save unruled', async ({ page }) => {
  await openTasting(page, 'live-tasting--hanging-scrolls');
  await page.evaluate(() => document.fonts.ready);
  const details = page.locator('.details');

  for (const height of [900, 781, 780]) {
    await page.setViewportSize({ width: 1440, height });
    const spacing = await details.evaluate((panel) => {
      const notes = panel.querySelector('textarea').getBoundingClientRect();
      const label = panel.querySelector('input[type=checkbox]').closest('label');
      const divider = label.parentElement;
      const top = divider.getBoundingClientRect().top;

      return {
        above: top - notes.bottom,
        rule: getComputedStyle(divider).borderTopWidth,
        below: label.getBoundingClientRect().top - top - divider.clientTop,
      };
    });
    expect(spacing).toEqual(
      height === 780 ? { above: 8, rule: '1px', below: 6 } : { above: 18, rule: '1px', below: 18 },
    );
    await expect(details.locator('footer')).toHaveCSS('border-top-width', '0px');
    await expect(details.locator('footer button')).toBeInViewport({ ratio: 1 });
  }
});

test('the landscape collapses without adding scroll distance above Save', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 725 });
  await openTasting(page, 'live-tasting--hanging-scrolls');
  await page.evaluate(() => document.fonts.ready);
  const details = page.locator('.details > section');
  expect(await details.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
  const gap = await details.locator('footer').evaluate((footer) => {
    const fields = footer.closest('form');
    const end = fields.querySelector('fieldset').getBoundingClientRect().bottom;
    const wash = fields.querySelector('[inert]').clientHeight;
    return Math.round(footer.getBoundingClientRect().top - end - wash);
  });
  expect(gap).toBe(6);
  await expect(page.getByRole('button', { name: 'Save tasting' })).toBeInViewport({ ratio: 1 });
});

test('assignment survives rotation and returns focus to the relocated control', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openTasting(page, 'selections--unnumbered');
  const track = page.getByLabel('Track infusions');
  await track.click();
  const cell = page.getByLabel('Lemon 3', { exact: true });
  await cell.check();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.picks').getByLabel('Track strength')).toBeChecked();
  await expect(page.locator('.picks').getByLabel('Track infusions')).not.toBeChecked();
  await expect(cell).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(track).toBeFocused();
  await track.click();
  await expect(cell).not.toBeChecked();
  await cell.check();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.details').getByLabel('Track strength')).toBeChecked();
  await expect(page.locator('.details').getByLabel('Track infusions')).not.toBeChecked();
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
  const current = page.locator('.tray [aria-current=true] > :first-child');
  await expect(current).toContainText('Infusion 20');
  await expect(current).toBeInViewport();
  await expect(page.locator('.tray [inert]')).toBeHidden();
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

    if (story === 'wrapped-flavor-chip') {
      expect(box.height).toBeGreaterThan(26);
    } else {
      expect(box.height).toBe(26);
    }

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

test('standalone landscape is decorative even when its only image fails', async ({ page }) => {
  const images = [];
  await page.route(
    /\/(hills|valley|sail|bridge|pagoda|bamboo|terraces|pine|village|plum)[.-].*svg/,
    (route) => {
      images.push(route.request().url());
      return route.abort();
    },
  );
  await page.goto('http://catalog.local/iframe.html?viewMode=story&id=atoms-landscape--standalone');
  const art = page.locator('[data-landscape=plum]');
  await expect(art).toHaveAttribute('aria-hidden', 'true');
  await expect(art).toHaveCSS('pointer-events', 'none');
  expect(await art.evaluate((el) => el.tabIndex)).toBe(-1);
  await expect.poll(() => images.length).toBe(1);
  expect(images[0]).toContain('/plum');
  await expect(page.locator('img')).toHaveCount(0);

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const box = await art.boundingBox();
    expect(box.height).toBeCloseTo((box.width * 112) / 320, 1);
  }
});

test('one crowded scroll keeps its footer and leaves its neighbor alone', async ({ page }) => {
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=organisms-scroll-panel--comparison',
  );
  await page.getByText('More fields').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const panel = page.getByRole('region').first();
  const painting = panel.locator('[inert]');
  const pine = page.getByRole('region').nth(1).locator('[inert]');
  const height = (el) => el.evaluate((node) => node.clientHeight);
  const other = await height(pine);
  expect(other).toBeGreaterThan(0);
  expect(await height(painting)).toBeGreaterThan(0);
  const tea = panel.getByRole('textbox').first();
  await tea.fill('Jasmine');
  await page.getByText('Compact').click();
  await expect(tea).toHaveValue('Jasmine');
  await expect(panel).toHaveCSS('border-top-width', '3px');
  await page.getByText('Compact').click();
  await page.getByText('More fields').click();
  expect(await height(painting)).toBe(0);
  expect(await height(pine)).toBe(other);
  const extent = await panel.evaluate((node) => node.scrollHeight);
  expect(extent).toBeGreaterThan(await height(panel));
  await page.getByText('Artwork').click();
  expect(await panel.evaluate((node) => node.scrollHeight)).toBe(extent);
  await tea.focus();

  for (let i = 0; i < 11; i++) {
    await page.keyboard.press('Tab');
  }

  const footer = panel.getByRole('button');
  await expect(footer).toBeFocused();
  await expect(footer).toBeInViewport({ ratio: 1 });
  await expect(footer).toHaveCSS('outline-style', 'solid');
  await page.getByText('Artwork').click();
  await page.getByText('More fields').click();
  expect(await height(painting)).toBeGreaterThan(0);
  await expect(tea).toHaveValue('Jasmine');
});

test.describe('developer landscape gallery', () => {
  test.use({ hasTouch: true });

  for (const locale of ['en', 'ua', 'cs']) {
    for (const width of [1440, 390]) {
      test(
        locale + ' at ' + width + ' preserves the selected scene through overflow',
        async ({ page }) => {
          await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
          await page.goto(
            'http://catalog.local/iframe.html?viewMode=story&id=organisms-ink-landscapes--closing-wash&globals=locale:' +
              locale,
          );
          const tiles = page.locator('main [role=group] button[aria-pressed]');
          const panel = page.getByRole('region', { name: 'Spring Mist' });
          const art = panel.locator('[data-landscape]');
          const wash = panel.locator('[inert]');
          const caption = page.locator('aside [aria-live] strong');
          await expect(tiles).toHaveCount(10);
          await expect(art).toHaveAttribute('data-landscape', 'sail');
          await expect(caption).toHaveText(
            locale === 'cs'
              ? 'Osamělá plachta'
              : locale === 'en'
                ? 'A single sail'
                : 'Самотнє вітрило',
          );
          await page.evaluate(() => document.fonts.ready);

          for (let i = 0; i < 10; i++) {
            const tile = tiles.nth(i);

            if (width === 390) {
              await tile.tap();
            } else if (i % 2) {
              await tile.click();
            } else {
              await tile.press('Enter');
            }

            const picture = tile.locator('[data-landscape]');
            await expect(tile).toHaveAttribute('aria-pressed', 'true');
            await expect(art).toHaveAttribute(
              'data-landscape',
              await picture.getAttribute('data-landscape'),
            );
            await expect(art).toHaveCSS(
              'background-image',
              await picture.evaluate((el) => getComputedStyle(el).backgroundImage),
            );
            await expect(art).not.toHaveCSS('background-image', 'none');
            await expect(caption).toHaveText((await tile.textContent()).slice(2).trim());
          }

          if (width === 390) {
            await page
              .getByRole('button', { name: /Next landscape|Наступний пейзаж|Další krajina/ })
              .tap();
            await expect(art).toHaveAttribute('data-landscape', 'hills');
            await page
              .getByRole('button', {
                name: /Previous landscape|Попередній пейзаж|Předchozí krajina/,
              })
              .tap();
          }

          const frame = await panel.boundingBox();
          await expect(wash).toBeVisible();
          const toggle = page.locator('aside button[aria-pressed]');
          await toggle.click();
          await expect(panel.locator('section')).toHaveCount(6);
          await expect(wash).toBeHidden();
          const extraHeight = await wash.evaluate((el) => {
            const panel = el.parentElement;
            const height = panel.scrollHeight;
            el.hidden = true;
            const delta = height - panel.scrollHeight;
            el.hidden = false;

            return delta;
          });
          expect(extraHeight).toBe(0);
          expect(await panel.boundingBox()).toEqual(frame);
          const last = panel.locator('section').last();
          // Explicitly center the group even when only a fractional edge is clipped.
          await last.evaluate((node) => node.scrollIntoView({ block: 'center' }));
          await expect(last).toBeInViewport({ ratio: 1 });
          await toggle.click();
          await expect(panel.locator('section')).toHaveCount(2);
          await expect(wash).toBeVisible();
          await expect(art).toHaveAttribute('data-landscape', 'plum');
          expect(await page.evaluate(() => localStorage.getItem('tea.drafts'))).toBeNull();
        },
      );
    }
  }
});

test('saved review keeps the same paper and highlights on phone and desktop', async ({ page }) => {
  for (const locale of ['en', 'ua', 'cs']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=pages-review--saved-workspace&globals=locale:' +
        locale,
    );
    const wheel = page.locator('svg[data-aroma-wheel]');
    await expect(wheel).toHaveCSS('width', '840px');
    await expect(page.locator('#storybook-root > [data-paper]')).not.toHaveCSS(
      'background-image',
      'none',
    );
    const rows = page.locator('.picks [aria-pressed]');
    await expect(rows).toHaveCount(3);
    await rows.nth(2).press('Enter');
    await expect(wheel.locator('[data-selected=true]')).toHaveCount(4);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(wheel).toHaveCSS('width', '358px');
    const toggle = page.locator('.workspace .switch');
    await toggle.click();
    await expect(page.locator('.details time')).toBeVisible();
    await expect(page.locator('main > footer button')).toBeInViewport();
    await toggle.click();
    await expect(rows.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await rows.first().press('Space');
    await expect(wheel.locator('[data-selected=true]')).toHaveCount(7);
  }
});

test('Czech selection remains local to Storybook and restores focus', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('tea.language', 'ua');
    localStorage.setItem('tea.drafts', 'untouched');
  });
  const requests = [];
  page.on('request', (req) => {
    if (req.url().includes('/api/v1/')) requests.push(req.url());
  });
  await page.goto(
    'http://catalog.local/iframe.html?viewMode=story&id=pages-review--public-unavailable',
  );
  await page.getByRole('button', { name: 'Switch language' }).press('Enter');
  const items = page.getByRole('menuitem');
  await expect(items).toHaveText(['English✓', 'Українська', 'Čeština']);
  expect(await items.evaluateAll((nodes) => nodes.map((node) => node.lang))).toEqual([
    'en',
    'uk',
    'cs',
  ]);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Změnit jazyk' })).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('lang', 'cs');
  expect(
    await page.evaluate(() => [localStorage['tea.language'], localStorage['tea.drafts']]),
  ).toEqual(['ua', 'untouched']);
  expect(requests).toEqual([]);
});

test('Czech ceremony announces rating, tea details and mixed sensory choices', async ({ page }) => {
  const live = 'http://catalog.local/iframe.html?viewMode=story&id=pages-live-tasting--czech-';
  await page.goto(live + 'ceremony');
  await page.getByRole('button', { name: 'Hodnocení 4' }).click();
  const rating = page.getByRole('group', { name: 'Bez hodnocení', exact: true });
  await expect(rating.locator('[aria-live]')).toHaveText('Bez hodnocení');

  await page.getByRole('tab', { name: 'Chuťový profil' }).click();
  await expect(page.getByText('Probíhající degustace Oolong · 2026')).toBeVisible();

  await page.goto(live + 'assignment');
  const dialog = page.getByRole('dialog', { name: 'Přiřadit k nálevům' });
  await expect(dialog.getByRole('columnheader', { name: 'Vjem', exact: true })).toBeVisible();
  await expect(dialog.getByText('U každého vjemu označte alespoň jeden nálev.')).toBeVisible();
  const confirm = dialog.getByRole('button', { name: 'Potvrdit' });
  await expect(confirm).toBeDisabled();

  for (const name of ['Limetka 1', 'Limetka 2', 'Svíravý 1', 'Vápno 2', 'Hořký 2']) {
    await dialog.getByRole('checkbox', { name, exact: true }).click();
  }

  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(dialog).toHaveCount(0);
});

for (const [appearance, asset] of [
  ['rolled-paper', 'paper'],
  ['pale-bamboo', 'bamboo'],
  ['celadon-silk', 'celadon'],
]) {
  test(`${appearance} keeps fixed rolls and a usable sheet without decorative images`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const url = `http://catalog.local/iframe.html?viewMode=story&id=organisms-scroll-panel--${appearance}&globals=locale:en`;
    const frame = page.locator(`[data-appearance="${appearance}"]`);
    const sheet = frame.getByRole('region');
    const rolls = frame.locator(':scope > span[aria-hidden]');
    const woven = page.locator('[data-appearance="woven"]').getByRole('region');
    const height = (region) => region.evaluate((el) => [el.clientHeight, el.scrollHeight]);
    await page.goto(url);
    await expect(rolls).toHaveCSS('pointer-events', 'none');
    await expect(rolls).toHaveCSS('background-image', new RegExp(`${asset}-head.*${asset}-foot`));
    const bounds = await rolls.boundingBox();
    await page.getByText('More fields', { exact: true }).click();
    expect(await height(sheet)).toEqual(await height(woven));
    await sheet.getByRole('button').focus();
    expect(await sheet.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await rolls.boundingBox()).toEqual(bounds);
    await page.getByText('Compact', { exact: true }).click();
    await expect(rolls).toBeHidden();
    await expect(sheet).toHaveCSS('border-top-width', '3px');

    for (const missing of [
      new RegExp(`${asset}-head`),
      new RegExp(`${asset}-foot`),
      new RegExp(`${asset}-(head|foot)`),
      /paper-fibre/,
    ]) {
      const failed = [];
      await page.route(missing, (route) => {
        failed.push(route.request().url());
        return route.abort();
      });
      await page.reload();
      await expect(sheet).toBeVisible();
      await expect.poll(() => failed.length).toBeGreaterThan(0);
      expect(await rolls.boundingBox()).toEqual(bounds);
      expect(await sheet.boundingBox()).toEqual(await frame.boundingBox());
      expect(
        await frame.evaluate((el) => getComputedStyle(el, '::before').backgroundColor),
      ).not.toBe('rgba(0, 0, 0, 0)');
      await sheet.getByRole('textbox').fill('Mist');
      await expect(sheet.getByRole('textbox')).toBeFocused();
      await page.unroute(missing);
    }

    expect(await violations(page)).toEqual([]);
  });
}
