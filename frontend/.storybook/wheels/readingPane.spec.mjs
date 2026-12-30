import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { mountCatalog } from '#storybook/static.mjs';
import { hash, prints, rows, verifyRows } from '#storybook/wheels/originals.mjs';

const id = 'pages-wheel-catalog--reading-pane';
const names = rows.map((row) => row.name);
const row = (page, name) => page.locator('[data-name="' + name + '"] button');
const tab = (page, name) => page.getByRole('tab', { name, exact: true });

async function open(page, locale = 'en', base = '/') {
  await mountCatalog(page.context(), base);
  await page.goto(
    'http://catalog.local' +
      base +
      'iframe.html?viewMode=story&id=' +
      id +
      '&globals=locale:' +
      locale,
  );
  await expect(page.locator('header [role=status]')).toHaveText(
    names.length + ' / ' + names.length,
  );
  await page.evaluate(() => document.fonts.ready);
}

async function targets(page, entries, base) {
  const links = await page.locator('a[data-target]').evaluateAll((anchors) =>
    anchors.map((a) => ({
      href: a.href,
      name: a.dataset.version,
      target: a.dataset.target,
      tab: a.target,
    })),
  );
  const variants = {};
  expect(links.length).toBeGreaterThan(0);

  for (const { href, name, target, tab } of links) {
    expect(tab).toBe('_blank');

    if (target.startsWith('print:')) {
      const bytes = await page.evaluate(
        async (url) => Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer())),
        href,
      );
      expect(hash(Buffer.from(bytes))).toBe(prints['atlas-' + target.slice(6) + '.jpg']);
    } else {
      expect(entries[target.split('&')[0]]?.type, target).toBe('story');
      expect(href).toBe(
        'http://catalog.local' + base + '?path=/story/' + target + '&globals=locale:cs',
      );
    }

    if (name) variants[name] = target;
  }

  return { primary: links[0].target, variants };
}

test('one sorted catalog keeps all original views, localized links and version-only prints at a nested base', async ({
  page,
}) => {
  test.slow();
  const { entries } = JSON.parse(readFileSync('storybook-static/index.json'));
  expect(
    Object.values(entries)
      .filter((entry) => entry.title === 'Tea views/Wheel catalog')
      .map((entry) => entry.id),
  ).toEqual([id]);
  const base = '/review/catalog/';
  await open(page, 'cs', base);
  const items = await page.locator('li[data-name]').evaluateAll((ls) =>
    ls.map((item) => ({
      name: item.dataset.name,
      stage: item.querySelector('[data-stage]').dataset.stage,
      collection: item.dataset.collection,
    })),
  );
  expect(items.map((item) => item.name)).toEqual(names);

  for (const item of items) {
    await row(page, item.name).click();
    await expect(row(page, item.name)).toHaveAttribute('aria-pressed', 'true');
    const tabs = page.getByRole('tab');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    const views = await tabs.evaluateAll((ts) => ts.map((t) => t.id.split('-tab-').at(-1)));
    expect(views).toEqual(Object.keys(rows.find((r) => r.name === item.name).views));
    item.views = {};
    item.versions = {};

    for (const [index, view] of views.entries()) {
      await tabs.nth(index).click();
      const { primary, variants } = await targets(page, entries, base);
      item.views[view] = primary;
      item.versions[view] = variants;
      await expect(page.getByRole('alert')).toHaveCount(0);

      if (item.collection === 'TeaWheel') {
        await expect(page.locator('[role=tabpanel] p').first()).toContainText('128');
      }

      if (item.name === 'Lotus folio') {
        expect(primary).toMatch(/^pages-review--current-lotus/);
        expect(variants['TeaRoom · 120 + 22']).toMatch(/^pages-review--(saved|historical)-lotus/);
      }
    }
  }

  verifyRows(items);
  const destinations = new Set(
    items
      .flatMap((item) => [
        ...Object.values(item.views),
        ...Object.values(item.versions).flatMap((versions) => Object.values(versions)),
      ])
      .map((target) => target.split('&')[0]),
  );
  const studies = Object.values(entries).filter(
    (entry) => entry.type === 'story' && entry.title.startsWith('Tea views/') && entry.id !== id,
  );
  expect(studies.filter((entry) => !destinations.has(entry.id))).toEqual([]);

  // Follow the actual manager URL, including both the locale and initial view.
  await row(page, 'Bamboo crown').click();
  await tab(page, '2D').click();
  const next = page.context().waitForEvent('page');
  await page.locator('a[data-target]').first().click();
  const destination = await next;
  const story = destination.frameLocator('#storybook-preview-iframe');
  await expect(story.locator('html')).toHaveAttribute('lang', 'cs', { timeout: 15000 });
  await expect(story.locator('header[data-plate=I] [id$="-tab-profile"]')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await destination.close();
  await expect(row(page, 'Bamboo crown')).toHaveAttribute('aria-pressed', 'true');
  await expect(tab(page, '2D')).toHaveAttribute('aria-selected', 'true');
});

test('filtering retains the explicit choice and resets a newly selected design to its first tab', async ({
  page,
}) => {
  await open(page);
  const search = page.getByRole('searchbox');
  const filter = page.getByRole('combobox');
  await row(page, 'Shino').press('Enter');
  await expect(row(page, 'Shino')).toBeFocused();
  await expect(page.locator('[aria-live=polite] h2')).toHaveText('Shino');
  await tab(page, 'Wheel').press('ArrowRight');
  await expect(tab(page, '2D')).toBeFocused();
  await expect(row(page, 'Shino')).toContainText('Painted petals');
  await search.fill('Revised aromas');
  await expect(page.locator('li[data-name]')).toHaveCount(8);
  await expect(row(page, 'Tea Room')).toHaveCount(0);
  await search.fill('Fine lines');
  await expect(page.locator('li[data-name]')).toHaveCount(5);
  await search.fill('Sea of mist');
  await expect(row(page, 'Cloudy Mountains')).toContainText('Sea of mist');
  await search.fill('Ink rim');
  await expect(row(page, 'Cloudy Mountains')).toContainText('Ink rim');
  await search.fill('Mesh checkbox');
  await expect(row(page, 'Citrus')).toBeVisible();
  await tab(page, '3D').click();
  await expect(page.locator('a[data-version="Mesh checkbox"]')).toHaveAttribute(
    'data-target',
    'templates-citrus--mesh-checkbox',
  );
  await search.fill('Mandarin phone');
  await expect(row(page, 'Citrus')).toContainText('Mandarin phone');
  await search.fill('  sILK tassels   ');
  await expect(row(page, 'Mountain fan')).toHaveAttribute('aria-pressed', 'true');
  await filter.selectOption('trial');
  await expect(page.getByRole('status')).toHaveText('0 / ' + names.length);
  await expect(page.getByText('No matching designs')).toBeVisible();
  await expect(page.getByRole('tabpanel')).toHaveCount(0);
  await filter.selectOption('edition');
  await search.clear();
  await expect(row(page, 'Shino')).toHaveAttribute('aria-pressed', 'true');
  await expect(tab(page, 'Wheel')).toHaveAttribute('aria-selected', 'true');
  await search.fill('minimalist');
  await expect(row(page, 'Glazed Cup')).toHaveAttribute('aria-pressed', 'true');
  await filter.selectOption('archive');
  await expect(row(page, 'Minimalist')).toBeVisible();
  await filter.selectOption('');
  await search.fill('  Orange PEEL profile  ');
  await expect(row(page, 'Citrus')).toBeVisible();
  await search.fill('Atlas I');
  await row(page, 'Bamboo slips').click();
  await search.clear();
  await expect(page.getByRole('tab')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Open print/ })).toBeVisible();
});

test('published illustrations share the same 38 observations and release their rotating surface', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  let reference;

  for (const [name, artwork] of [
    ['Cloudy Mountains', 'cloudy-mountains'],
    ['Ink currents', 'ink'],
    ['Ripple pools', 'ripple'],
    ['Mountain fan', 'mountain'],
    ['Lotus folio', 'lotus'],
  ]) {
    await row(page, name).click();
    const art = page.locator('svg[data-artwork="' + artwork + '"]');
    const outer = art.locator('[data-ring=outer]');
    const identities = () =>
      outer.evaluateAll((choices) => choices.map((choice) => choice.dataset.id).sort());
    await expect(outer).toHaveCount(128);
    reference ??= await identities();
    expect(new Set(reference).size).toBe(128);
    expect(await identities()).toEqual(reference);
    await expect(page.getByRole('tabpanel')).toContainText('TeaWheel · 128 aromas · 8 infusions');
    await tab(page, '2D').click();
    await expect(page.locator('[data-ready="2d"]')).toHaveAttribute('data-points', '38');
    expect(await identities()).toEqual(reference);
    await tab(page, '3D').click();
    const stage = page.locator('[data-ready="3d"]');
    await expect(stage).toHaveAttribute('data-points', '38');
    expect(await identities()).toEqual(reference);
    const initial = await stage.getAttribute('data-angle');
    await stage.locator('canvas[role=img]').press('ArrowRight');
    await expect(stage).not.toHaveAttribute('data-angle', initial);
    await row(page, 'Tea Room').click();
    await expect(page.locator('canvas[role=img]')).toHaveCount(0);
    await expect(page.getByRole('tabpanel')).toContainText(
      'TeaRoom · 120 aromas, 10 tastes and textures, 12 character notes',
    );
  }

  expect(await page.evaluate(() => localStorage.getItem('tea.drafts'))).toBeNull();
});

test('a failed still or interactive canvas keeps the links and list usable', async ({ page }) => {
  await open(page);
  await row(page, 'Bamboo crown').click();
  await page.route('**/bamboo-crown-profile-*.jpg*', (route) => route.abort());
  await tab(page, '2D').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('link', { name: /Open story/ })).toBeVisible();
  await row(page, 'Ink currents').click();
  await page.evaluate(() => {
    const draw = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === '2d' ? null : draw.call(this, type, ...args);
    };
  });
  await tab(page, '2D').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('[data-version=ProfileScene]')).toBeVisible();
  await row(page, 'Tea Room').click();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test.describe('catalog on touch screens', () => {
  test.use({ hasTouch: true });

  for (const [locale, label] of [
    ['en', 'Wheel catalog'],
    ['cs', 'Katalog kol'],
    ['ua', 'Каталог кіл'],
  ]) {
    test(
      'language and order at both sides of the phone breakpoint in ' + locale,
      async ({ page }) => {
        await open(page, locale);
        await expect(page.getByRole('heading', { name: label })).toBeVisible();

        for (const width of [1440, 821, 820, 390, 320]) {
          await page.setViewportSize({ width, height: 844 });
          const list = page.getByRole('list');
          const panel = page.getByRole('tabpanel');
          const rect = await list.boundingBox();
          const picture = await panel.boundingBox();
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);

          if (width <= 820) {
            expect(rect.y).toBeGreaterThan(picture.y);
            expect(await list.evaluate((ul) => ul.parentNode.clientHeight)).toBeLessThanOrEqual(
              355,
            );
          } else {
            expect(picture.x).toBeGreaterThan(rect.x + rect.width);
          }
        }

        await row(page, 'Bamboo slips').tap();
        await expect(row(page, 'Bamboo slips')).toHaveAttribute('aria-pressed', 'true');
        await row(page, 'Celadon seals').tap();
        await tab(page, '2D').tap();
        await expect(page.locator('a[data-target]').first()).toHaveAttribute(
          'href',
          './?path=/story/pages-prototypes-aroma-atlas--g&args=initial:profile&globals=locale:' +
            locale,
        );
      },
    );
  }
});

test('landing proportions links preserve each lineup, view and locale', async ({ page }) => {
  const versions = {
    Citrus: ['Citrus center', 'Shino center', 'Lotus center'],
    'Cloudy Mountains': ['Lotus center'],
    'Lotus folio': ['Lotus center'],
    'Ripple pools': ['Citrus center', 'Shino center'],
    Shino: ['Citrus center', 'Shino center'],
  };
  const story = { 'Citrus center': 'a', 'Shino center': 'b', 'Lotus center': 'c' };
  const sizes = [
    { width: 1440, height: 900, locale: 'en', wheelTab: 'Wheel' },
    { width: 390, height: 844, locale: 'ua', wheelTab: 'Коло' },
  ];

  for (const { width, height, locale, wheelTab } of sizes) {
    await page.setViewportSize({ width, height });
    await open(page, locale);
    await page.getByRole('searchbox').fill('Landing ·');
    const names = page.locator('li[data-name]');
    await expect(names).toHaveCount(Object.keys(versions).length);
    expect(await names.evaluateAll((items) => items.map((item) => item.dataset.name))).toEqual(
      Object.keys(versions),
    );

    for (const [name, centers] of Object.entries(versions)) {
      await row(page, name).click();

      for (const [label, view] of [
        [wheelTab, 'wheel'],
        ['2D', 'profile'],
        ['3D', 'tower'],
      ]) {
        await tab(page, label).click();
        await expect(page.locator('a[data-version^="Landing ·"]')).toHaveCount(centers.length);

        for (const center of centers) {
          const link = page.locator('a[data-version="Landing · ' + center + '"]');
          const target =
            'tea-views-landing-proportions--' + story[center] + '&args=initial:' + view;
          await expect(link).toHaveAttribute('data-target', target);
          await expect(link).toHaveAttribute(
            'href',
            './?path=/story/' + target + '&globals=locale:' + locale,
          );
        }
      }
    }
  }
});

test('Iron seam opens the permanent Shino scene in the catalog locale and rotates', async ({
  page,
}) => {
  for (const [width, height, locale] of [
    [1440, 900, 'en'],
    [390, 844, 'ua'],
  ]) {
    await page.setViewportSize({ width, height });
    await open(page, locale);
    await page.getByRole('searchbox').fill('Iron seam');
    await expect(page.locator('li[data-name]')).toHaveCount(1);
    await row(page, 'Shino').click();
    await tab(page, '3D').click();
    const link = page.locator('a[data-version="Iron seam"]');
    const target = 'organisms-profile-scene--iron-seam';
    await expect(link).toHaveAttribute(
      'href',
      './?path=/story/' + target + '&globals=locale:' + locale,
    );
    await page.goto(
      'http://catalog.local/iframe.html?id=' + target + '&viewMode=story&globals=locale:' + locale,
    );
    const cup = page.locator('[data-surface="kiln-freckles"]');
    await expect(cup).toHaveAttribute('data-links', '3', { timeout: 15000 });
    const angle = await cup.getAttribute('data-angle');
    await cup.locator('canvas[role=img]').press('ArrowRight');
    await expect(cup).not.toHaveAttribute('data-angle', angle);
  }
});
