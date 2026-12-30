import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';

import { serveCatalog } from '#storybook/static.mjs';
import { boards } from '#verification/boards.mjs';
import { compare } from '#verification/pixels.mjs';

import { referenceHost } from '#verification/visual/reference-host.mjs';

const { entries } = JSON.parse(readFileSync('storybook-static/index.json'));
const reviewed = { 3: '3-library-drawer.png', 7: '7-account-menu.png' };

test.beforeEach(serveCatalog);

for (const { id, name, story, viewport, locale } of boards) {
  test([id, name, locale, viewport.width, viewport.height].join(' '), async ({ page }, info) => {
    expect(entries[story]?.type, story).toBe('story');
    await page.setViewportSize(viewport);
    await page.clock.setFixedTime(new Date('2026-12-20T14:00:00Z'));
    await page.goto(
      'http://catalog.local/iframe.html?viewMode=story&id=' + story + '&globals=locale:' + locale,
    );
    await expect(page.locator('#storybook-root')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', locale === 'ua' ? 'uk' : 'en');

    if ([1, 4, 8, 10, 12, 13, 16, 18].includes(id)) {
      await expect(page.locator('[data-ring]')).toHaveCount(142);
    }

    if (id === 3) await expect(page.locator('nav')).toBeVisible();

    if (id === 7) {
      await expect(page.getByText('Pat', { exact: true })).toBeVisible();
      await expect(page.locator('.account')).toHaveCSS('opacity', '1');
    }

    if (id === 4) {
      await expect(page.locator('button[aria-pressed=true]').first()).toContainText('Infusion 2');
    }

    if ([11, 15].includes(id)) await expect(page.getByRole('form')).toBeVisible();

    if (id === 5) {
      await expect(page.locator('[data-guest-journey] canvas')).toHaveCount(3);
      // The ceramic hairlines arrive after the wheel paints its base glaze.
      await page.locator('[data-wheel=shino] pattern[id$=cracks] image').evaluate(async (tile) => {
        const image = new Image();
        image.src = tile.getAttribute('href');
        await image.decode();
      });
      await expect(
        page
          .locator('[data-sample-notes]')
          .getByRole('button', { name: 'Dark honey', exact: true }),
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(
        page.getByRole('button', { name: 'Scroll to see the 2D profile' }),
      ).toBeVisible();
    }

    if (id === 6) await expect(page.locator('.editor')).toBeVisible();

    if (id === 7) await expect(page.getByText('pat@example.invalid')).toBeVisible();

    if ([2, 3, 11, 14, 17].includes(id)) {
      await expect(page.locator('.filters .pill')).toHaveCount(id === 14 ? 1 : 2);
    }

    // The saved wheel is painted after its square enters the viewport.
    if ([2, 3, 7, 14, 19].includes(id)) {
      await expect(page.locator('.record canvas[data-points]').first()).toBeVisible();
    }

    if (id === 18 || id === 1) await expect(page.getByRole('alert').first()).toBeVisible();

    if (id === 19) await expect(page.locator('.record .pill')).toHaveCount(15);

    if (id === 10) await expect(page.locator('[form=save-tasting]')).toBeDisabled();

    const paper = await page.evaluate(async () => {
      const surface = document.querySelector('#storybook-root > [data-paper]') ?? document.body;
      const background = getComputedStyle(surface).backgroundImage;

      if (!background.startsWith('url("')) throw new Error('Missing page paper');

      const tile = new Image();
      tile.src = background.slice(5, -2);
      await Promise.all([document.fonts.ready, tile.decode()]);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));

      return [tile.naturalWidth, tile.naturalHeight];
    });
    expect(paper).toEqual([512, 512]);
    await expect(page.locator('.sb-show-errordisplay')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    const png = await page.screenshot({
      animations: 'disabled',
      caret: 'hide',
      fullPage: false,
    });
    const file = reviewed[id] ?? id + '-' + name + '.png';

    if (process.env.TEA_CANDIDATES === '1') {
      await writeFile(info.outputPath(file), png);
    } else {
      await compare(
        referenceHost() + file,
        png,
        (n) => info.outputPath(n),
        [1, 10, 16, 18].includes(id),
      );
    }
  });
}
