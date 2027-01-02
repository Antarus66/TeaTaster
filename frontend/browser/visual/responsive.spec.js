const { roomDefault, wheelDefault } = require('#browser/shared/fixture.js');
const { pattern, matches } = require('#browser/shared/api/protocol.js');
const { currentTerms, respond } = require('#browser/shared/api/mocks.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { session, choiceId } = require('#browser/shared/contracts.js');
const { filter } = require('#browser/history/filters.js');

const sizes = [
  [1440, 900],
  [1920, 1080],
  [1280, 800],
  [1121, 780],
  [1120, 780],
  [1024, 768],
  [901, 700],
  [900, 700],
  [768, 1024],
  [740, 360],
  [721, 450],
  [720, 450],
  [571, 360],
  [570, 360],
  [390, 844],
  [320, 568],
];

async function fit(page, width, height, workspace = false) {
  await page.setViewportSize({ width, height });
  // The wheel previews repaint after their ResizeObserver measures the new card sizes.
  await expect
    .poll(
      () =>
        page.evaluate(() => ({
          x: document.documentElement.scrollWidth - innerWidth,
          y: document.documentElement.scrollHeight - innerHeight,
          outside: Array.from(
            document.querySelectorAll(
              'button, input, select, textarea, .pill, .panel, .record, .teaRow, .preview, .hint, .drawer, .account, svg[data-aroma-wheel]',
            ),
          )
            .filter((n) => {
              const r = n.getBoundingClientRect();

              return (
                r.width &&
                !n.closest('.filters>div,[aria-hidden=true] .drawer,.MuiModal-hidden') &&
                (r.left < -1 || r.right > innerWidth + 1)
              );
            })
            .map((n) => n.outerHTML.slice(0, 100)),
        })),
      { message: 'Layout fits at ' + width + ' × ' + height },
    )
    .toMatchObject({ x: 0, outside: [], ...(workspace ? { y: 0 } : {}) });
}

async function box(locator, expected) {
  await expect
    .poll(async () => {
      const r = await locator.boundingBox();
      return r && Object.keys(expected).map((k) => Math.round(r[k]));
    })
    .toEqual(Object.values(expected));
}

async function member(page) {
  const flavors = [
    'Lemon',
    'Rose',
    'Fresh',
    'Sweet',
    'Osmanthus',
    'Light honey',
    'Velvety',
    'Dark honey',
    'Roasted chestnut',
    'Cardamom',
    'Rich',
    'Astringent',
  ];

  const colors = [
    '#de9982',
    '#d8c8bd',
    'white',
    'white',
    '#d8c8bd',
    '#e1aa87',
    'white',
    '#e1aa87',
    '#e9d99e',
    '#dfb661',
    'white',
    'white',
  ];

  const aromas = flavors.map((en, i) => ({
    id: choiceId(i),
    en,
    ua: 'Довга назва аромату ' + i,
    color: colors[i],
  }));

  const teas = ['Spring Mist', 'Jasmine Pearl', 'Tieguanyin Autumn', 'Dancong Honey Orchid'].map(
    (name, i) => ({
      id: i + 1,
      name,
      type_name: i === 1 ? 'Green' : 'Oolong',
      type: i === 1 ? 2 : 1,
      archived_at: null,
      producer: ['Cloud Ridge', 'Green River Garden', 'Stone Terrace', 'Phoenix Hill'][i],
    }),
  );

  const cards = [0, 2, 3].map((k, i) => ({
    id: i + 1,
    tea: teas[k],
    tracking: true,
    rating: [4, 5, 3][i],
    started_at: ['2026-12-20', '2026-12-02', '2026-11-14'][i] + 'T12:00:00Z',
    choices: [
      [0, 1, 2, 3],
      [4, 5, 2, 6, 3],
      [7, 8, 9, 10, 11],
    ][i].map((j) => aromas[j]),
  }));
  const stub = (path, json) =>
    page.route(matches(path), (r) =>
      r.request().method() === 'GET' ? respond(r, json) : r.fallback(),
    );
  await currentTerms(page);
  await stub('session/', session('[Account name]', { email: '[email, if shared]' }));
  await stub('tea-types/', [
    { id: 1, name: 'Oolong' },
    { id: 2, name: 'Green' },
  ]);
  await stub('teas/', { results: teas, next: null });
  await page.route(matches('tastings/'), (route) => {
    if (route.request().method() !== 'GET') return route.fallback();

    const { start, end } = Object.fromEntries(new URL(route.request().url()).searchParams);
    const results = cards.filter(({ started_at }) => {
      const date = started_at.slice(0, 10);
      return (!start || date >= start) && (!end || date <= end);
    });
    const face = {
      publication_id: 1,
      revision: 1,
      drawing: { color: 'white', bands: [], slots: aromas },
    };
    return respond(route, {
      results: results.map((card) => ({
        ...card,
        profile: {
          publication_id: 1,
          groups: [{ number: 1, picks: card.choices.map((choice) => choice.id) }],
        },
      })),
      profile_faces: results.length ? [face] : [],
      aromas,
      total: results.length,
    });
  });
}

async function locale(page) {
  await page.getByLabel('Switch language').click();
  await page.getByRole('menuitem', { name: 'Українська' }).click();
  await page.locator('#basic-menu').waitFor({ state: 'hidden' });
}

test('history, drawer, profile and editor match the desktop frames and reflow', async ({
  page,
}, info) => {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00Z'));
  await member(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/new-degustation');
  await page.locator('[data-ring]').first().waitFor();
  await page.goto('/');
  await filter(page, 'type', '1');
  await filter(page, 'start', '2026-11-01');
  const save = (name) => page.screenshot({ path: info.outputPath(name + '.png') });
  await box(page.locator('.record').first(), { x: 98, width: 432, height: 432, y: 193 });
  const calendar = page.getByRole('region', { name: 'Tasting calendar' });
  await box(calendar, { x: 1002, width: 340, y: 193 });
  await expect(calendar).toContainText('2 tastings · 2 days');
  await box(page.locator('.record .pill').first(), { height: 22 });
  await expect(page.locator('.record time').first()).toHaveText('20 Dec 2026');
  await box(page.locator('.title'), { y: 76 });
  await box(page.locator('.record').nth(1), { x: 546, width: 432, y: 193 });
  await box(page.locator('.record').last(), { x: 98, width: 432, y: 641 });
  await expect(page.locator('.record').nth(1)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.chips').first()).toHaveCSS('gap', '6px');
  await save('history');
  const menu = page.locator('header').getByLabel('Open menu');
  await menu.click();
  await box(page.locator('.drawer'), { width: 300, x: 0, height: 900 });
  await expect(page.locator('nav [aria-current]')).toHaveText('Tasting history');
  await expect(page.locator('.drawer nav > a')).toHaveText(['Tasting history', 'My teas']);
  const footer = page.locator('.drawer nav > :last-child');
  await expect(footer.locator('a')).toHaveText(['Operator', 'Privacy', 'Terms of use', 'Cookies']);
  await expect(footer).toHaveCSS('border-top-style', 'solid');
  const clearance = await footer.evaluate((element) => ({
    bottom: element.getBoundingClientRect().bottom,
    padding: parseFloat(getComputedStyle(element).paddingBottom),
    columns: getComputedStyle(element.firstElementChild).gridTemplateColumns.split(' ').length,
  }));
  expect(clearance.bottom).toBe(900);
  expect(clearance.padding).toBeGreaterThanOrEqual(12);
  expect(clearance.columns).toBe(2);
  await save('drawer');
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  const profile = page.locator('header').getByLabel('Profile menu');
  await profile.click();
  await box(page.locator('.account'), { width: 248, x: 1176, y: 52 });
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await expect(profile).not.toHaveCSS('box-shadow', 'none');
  await expect(page.getByRole('menuitem', { name: 'Sign out' })).toHaveCSS(
    'border-top-style',
    'solid',
  );
  await expect(page.locator('#menu-appbar .MuiBackdrop-root')).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  );
  await save('profile');
  await fit(page, 320, 568);
  await page.mouse.click(10, 300);
  await expect(profile).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.filters .pill')).toHaveCount(2);
  await locale(page);

  for (const [w, h] of sizes) {
    await fit(page, w, h);
    await expect(page.locator('.filters>button').last()).toBeInViewport();
  }

  await save('history-small');
  await page.goto('/collection');
  await page.getByLabel('Змінити мову').click();
  await page.getByRole('menuitem', { name: 'English' }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page
    .getByRole('button', { name: /^Edit / })
    .nth(1)
    .click();
  await box(page.locator('.library'), { x: 280, width: 880 });
  await box(page.locator('.title'), { y: 76 });
  await expect(page.locator('.title')).toHaveCSS('margin-bottom', '16px');
  await save('collection');
  await page.getByLabel('Producer').fill('Long'.repeat(38));
  await locale(page);

  for (const [w, h] of sizes) {
    await fit(page, w, h);
  }

  await expect(page.locator('.editor input').last()).toHaveValue('Long'.repeat(38));
  await save('collection-small');
});

test('guest preview and workspace resize without data loss', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await box(page.locator('header'), { height: 48 });
  const drawings = page.locator('[data-guest-journey] canvas');
  await expect(drawings).toHaveCount(3);
  await expect(drawings.and(page.locator('[data-infusions="8"][data-points="38"]'))).toHaveCount(3);
  const widths = await drawings.evaluateAll((items) => items.map((item) => item.clientWidth));
  expect(widths[0]).toBe(widths[2]);
  expect(widths[0] / widths[1]).toBeCloseTo(27 / 46, 2);
  const guest = page.locator('[data-guest-journey]');
  const picks = (name) => guest.locator('figure').getByRole('button', { name, exact: true });
  const honey = picks('Dark honey');
  const orange = picks('Candied orange peel');
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  const originalDraft = await draft();
  await expect(honey).toHaveCount(3);
  await honey.nth(1).click();
  await expect(
    guest.getByRole('button', { name: 'Dark honey', exact: true, pressed: false }),
  ).toHaveCount(4);
  await expect(drawings.and(page.locator('[data-infusions="8"][data-points="30"]'))).toHaveCount(3);
  await expect(orange.first()).toHaveAttribute('aria-pressed', 'false');
  await orange.first().press('Enter');
  await expect(
    guest.getByRole('button', { name: 'Candied orange peel', exact: true, pressed: true }),
  ).toHaveCount(3);
  await expect(drawings.and(page.locator('[data-infusions="8"][data-points="31"]'))).toHaveCount(3);
  await expect(page).toHaveURL('/');
  expect(await draft()).toBe(originalDraft);
  await page.screenshot({ path: info.outputPath('guest.png') });
  await locale(page);

  for (const [w, h] of sizes) {
    await fit(page, w, h);

    if (w <= 820) {
      const [left, center, right] = await drawings.evaluateAll((items) =>
        items.map((el) => el.getBoundingClientRect().toJSON()),
      );
      expect(center.y).toBeLessThan(left.y);
      expect(left.x).toBeLessThan(right.x);
      expect(left.width / center.width).toBeCloseTo(0.42, 2);
    }
  }

  await expect(
    page
      .locator('[data-guest-journey] [data-wheel=citrus]')
      .getByRole('button', { name: 'Темний мед', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Почати дегустацію', exact: true }).click();
  await page.waitForURL(/new-degustation/);
  await page
    .getByRole('tabpanel')
    .locator('[data-tier=group][aria-label=Цитрусові]')
    .press('Enter');
  await page.getByRole('button', { name: 'Лимон', exact: true }).press('Enter');
  await expect(page.locator('.tray .pill')).toHaveCount(1);

  for (const [w, h] of sizes) {
    await fit(page, w, h, true);
  }
});

test('guest journey keeps 3D views fixed through the footer and respects reduced motion', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const journey = page.locator('[data-guest-journey] [data-view]');
  const faces = journey.locator('[data-wheel] [data-names]');
  const matrix = () => faces.evaluateAll((items) => items.map((item) => item.style.transform));
  const scroll = (units) =>
    page.evaluate((distance) => window.scrollTo(0, innerHeight * distance), units);
  await expect(journey).toHaveAttribute('data-view', 'wheel');
  await scroll(0.825);
  await expect(journey).toHaveAttribute('data-view', 'profile');
  await scroll(1.65);
  await expect(journey).toHaveAttribute('data-view', 'tower');
  await expect(journey.locator('figcaption')).toContainText(['Citrus', 'Shino', 'Ripple pools']);
  await expect(faces).toHaveCount(3);
  const original = await matrix();
  const models = journey.locator('canvas');

  for (const index of [0, 1, 2]) {
    const model = models.nth(index);
    await model.hover();
    expect(await matrix()).toEqual(original);
    const box = await model.boundingBox();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.65, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await matrix())[index]).not.toBe(original[index]);
    const rotated = await matrix();
    expect(rotated.filter((value, i) => value !== original[i])).toHaveLength(1);
    await model.press('ArrowLeft');
    await expect.poll(matrix).not.toEqual(rotated);
    await model.press('Home');
    await expect.poll(matrix).toEqual(original);
  }

  await expect(page.getByRole('button', { name: 'Back to the wheels' })).toBeVisible();
  await scroll(2);
  await expect(page.locator('footer')).toBeInViewport();
  expect(await matrix()).toEqual(original);
  await scroll(0.825);
  await expect(journey).toHaveAttribute('data-view', 'profile');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await scroll(1.65);
  await expect.poll(matrix).toEqual(original);
  await page.getByRole('button', { name: 'Back to the wheels' }).click();
  await expect(journey).toHaveAttribute('data-view', 'wheel');
  await page.getByRole('button', { name: /3D evolution/ }).press('Enter');
  await expect(journey).toHaveAttribute('data-view', 'tower');
});

test('tracked workspace, validation, hidden groups and keyboard recovery', async ({
  page,
}, info) => {
  await roomDefault(page);
  await member(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/new-degustation');
  const svg = page.locator('svg[data-aroma-wheel]');
  const pick = async (name, infusion) => {
    await expect(page.getByLabel('Infusion number')).toHaveValue(String(infusion));
    await svg.getByLabel(name, { exact: true }).press('Enter');
    const label = `Remove ${name} · Infusion ${infusion}`;
    await expect(page.getByLabel(label, { exact: true })).toBeVisible();
  };
  await box(svg, { x: 300, y: 54, width: 840, height: 840 });
  await page.getByLabel('Track infusions').click();
  await pick('Lemon', 1);
  await pick('Rose', 1);
  await page.getByLabel('Next infusion').click();
  await pick('Fresh', 2);
  await pick('Lemon', 2);
  await page.getByRole('button', { name: 'Rating 4' }).press('Space');
  await page.getByLabel('Notes').fill('Light floral start, sweet finish.');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Track strength')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Track infusions')).toBeFocused();
  await page.getByLabel('Infusion number').press('Enter');
  await expect(page.locator('#tea-error')).toHaveCount(0);
  const fields = page.locator('.saveForm fieldset fieldset input[type=number]');

  for (const [i, n] of [95, 120, 5, 25].entries()) {
    await fields.nth(i).fill(String(n));
  }

  const save = page.getByText('Save tasting', { exact: true });
  await save.click();
  await expect(page.locator('#tea-choice')).toHaveAttribute('aria-invalid', 'true');
  await box(svg, { x: 300, y: 54, width: 840, height: 840 });
  await box(page.locator('.details'), { x: 14, y: 54, width: 270, height: 840 });
  await box(page.locator('.picks'), { x: 1156, y: 54, width: 270, height: 840 });
  await expect(page.locator('.details [data-landscape=hills]')).toHaveCount(1);
  await expect(page.locator('.picks [data-landscape=valley]')).toHaveCount(1);
  await expect(page.locator('.panel > span[aria-hidden=true]:visible')).toHaveCount(2);
  await expect(page.locator('.tray .chips').first()).toHaveCSS('gap', '6px');
  await expect(page.locator('.saveForm fieldset fieldset')).toHaveCSS('gap', '6px');
  await box(fields.first(), { height: 28 });
  await box(page.locator('#tea-choice'), { height: 28 });
  await box(page.locator('textarea'), { height: 48 });
  await expect(page.locator('.picks input')).toHaveCount(0);
  await expect(page.locator('.details .steps')).toHaveCount(1);
  await box(save, { height: 36, width: 240 });
  await box(page.locator('.tray .pill').first(), { height: 26 });
  await page.screenshot({ path: info.outputPath('workspace.png') });

  for (const [w, h] of [
    [768, 1024],
    [1024, 768],
    [740, 360],
    [390, 844],
  ]) {
    await fit(page, w, h, true);
    await expect(page.locator('.picks .steps, .picks [aria-pressed=true]').first()).toHaveCount(1);
    await expect(page.locator('.details .steps')).toHaveCount(0);
    // Validation opened Details before rotation.
    await page.locator('#tea-error').scrollIntoViewIfNeeded();
    await expect(page.locator('#tea-error')).toBeInViewport();
    await expect(page.locator('textarea')).toHaveValue('Light floral start, sweet finish.');
    await expect(fields.first()).toHaveValue('95');
    await page.screenshot({ path: info.outputPath('details-' + w + '.png') });
    await page.locator('.switch').click();
    await expect(page.locator('.tray [aria-current=true]')).toContainText('Infusion 2');
    const frames = page.locator('.panel > span[aria-hidden=true]:visible');

    if (w === 390) {
      await box(svg, { x: 16, width: 358, height: 358 });
      await box(page.locator('.switch'), { height: 44 });
      await expect(frames).toHaveCount(0);
      await expect(page.locator('[data-landscape]')).toHaveCount(0);
    } else {
      await expect(frames).toHaveCount(1);
      await expect(page.locator('.picks [data-landscape=valley]')).toHaveCount(1);
    }

    const wheel = await svg.boundingBox();
    const picks = await page.locator('.picks').boundingBox();

    if (w < h) {
      expect(picks.y).toBeGreaterThanOrEqual(wheel.y + wheel.height);
    } else {
      expect(picks.x).toBeGreaterThanOrEqual(wheel.x + wheel.width);
    }

    await page.screenshot({ path: info.outputPath('workspace-' + w + '.png') });
    await page.locator('.switch').click();
  }

  await fit(page, 1440, 900, true);
  await page.getByRole('button', { name: 'Rating 4' }).press('Space');
  await expect(page.locator('.stars [aria-pressed=true]')).toHaveCount(0);
  await page.locator('#tea-choice').selectOption('1');
  await fields.first().fill('-2');
  await page.getByLabel('Previous infusion').click();
  await expect(fields.first()).toHaveValue('');
  await save.click();
  await expect(fields.first()).toHaveValue('-2');
  await expect(fields.first()).toBeFocused();
  await fields.first().fill('95');
  await page.getByLabel('Remove Lemon · Infusion 1', { exact: true }).click();
  await expect(page.locator('.tray .pill')).toHaveCount(3);
  await expect(svg.getByLabel('Lemon', { exact: true })).toHaveAttribute('aria-pressed', 'true');
  await locale(page);

  for (const [w, h] of sizes) {
    await fit(page, w, h, true);

    if (await page.locator('.switch').isVisible()) {
      if ((await page.locator('.switch').getAttribute('aria-expanded')) !== 'true') {
        await page.locator('.switch').click();
      }

      await fit(page, w, h, true);
      await expect(fields.first()).toHaveValue('95');
      await expect(page.locator('textarea')).toHaveValue('Light floral start, sweet finish.');
      await page.locator('button[form=save-tasting]').scrollIntoViewIfNeeded();
      await expect(page.locator('button[form=save-tasting]')).toBeInViewport();
      await page.locator('.switch').click();
    }

    if (w <= 570) {
      const group = page.locator('.tray .disclose');
      await expect(group).toBeVisible();

      if ((await group.getAttribute('aria-expanded')) === 'false') await group.click();

      await expect(group).toHaveAttribute('aria-expanded', 'true');
    }

    await expect(page.locator('.tray .pill')).toHaveCount(3);
  }

  await page.locator('.switch').click();
  await page.locator('textarea').focus();
  await fit(page, 320, 330, true);
  await page.locator('textarea').scrollIntoViewIfNeeded();
  await expect(page.locator('textarea')).toBeInViewport();
});

test('history paging, loading failure, empty results and filter retention', async ({ page }) => {
  await member(page);
  let state = 'paged';
  await page.route(matches('tastings/'), (route) => {
    if (route.request().method() !== 'GET') return route.fallback();

    const params = new URL(route.request().url()).searchParams;
    const number = params.get('page');

    if (state === 'failed') return route.abort();

    if (params.get('end')) {
      return respond(route, { total: 0, results: [], aromas: [], profile_faces: [] });
    }

    const results =
      state === 'empty'
        ? []
        : [
            {
              id: 1,
              started_at: '2026-03-29T22:00:00Z',
              tracking: false,
              tea: {
                id: 1,
                type: 1,
                archived_at: null,
                name: 'Page ' + number,
                type_name: 'Green',
              },
              choices: [],
              profile: { publication_id: 1, groups: [{ picks: [] }] },
            },
          ];

    return respond(route, {
      total: results.length ? 21 : 0,
      results,
      aromas: [],
      profile_faces: results.length ? [{ publication_id: 1, revision: 1, drawing: null }] : [],
    });
  });
  await page.goto('/');
  await filter(page, 'name', 'Spring');
  await page.getByText('Next', { exact: true }).click();
  await expect(page.getByText('Page 2')).toBeVisible();
  await expect(page.locator('.record [role=img]')).toHaveCount(0);
  await locale(page);
  await expect(page.getByText('Page 2')).toBeVisible();
  await expect(page.locator('.filters')).toContainText('Spring');
  await page.getByRole('button', { name: 'Прибрати Назва чаю · Spring' }).click();
  await expect(page.getByText('Page 1')).toBeVisible();
  state = 'empty';
  await page.reload();
  await expect(page.locator('.listing p')).toBeVisible();
  await expect(page.locator('.listing [role=alert]')).toHaveCount(0);
  state = 'failed';
  await page.reload();
  await expect(page.locator('.listing [role=alert]')).toBeVisible();
});

test.describe('phone interaction', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 }, isMobile: true });

  test('guest tap, groups, matrix, last chip, drawer and rotation', async ({ page }) => {
    await wheelDefault(page, 'minimal');
    await page.goto('/');
    await page.getByRole('button', { name: 'Start tasting', exact: true }).tap();
    await page.waitForURL(/new-degustation/);
    const citrus = page.getByRole('tabpanel').locator('[data-tier=group][aria-label=Citrus]');
    await citrus.tap();
    const browser = page.locator('[data-family-browser]');
    const lemon = browser.getByRole('button', { name: 'Lemon', exact: true });
    await lemon.scrollIntoViewIfNeeded();
    const b = await lemon.boundingBox();
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    await expect(citrus.locator('circle')).toHaveCount(1);
    await expect(lemon).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('slider').press('Escape');
    await page.getByText('Track infusions').tap();
    const matrix = page.getByRole('dialog');
    await expect(matrix.getByRole('columnheader')).toHaveCount(7);
    await matrix.getByRole('button', { name: '16–20', exact: true }).tap();
    const lastCell = matrix.getByLabel('Lemon 20', { exact: true });
    await expect(lastCell).toBeInViewport();
    await lastCell.tap();
    await fit(page, 740, 360, true);
    await expect(lastCell).toBeChecked();
    await box(matrix.getByRole('button', { name: 'Confirm' }), { height: 44 });
    await expect(matrix.getByRole('button', { name: 'Cancel' })).toBeInViewport();
    await expect(matrix.getByRole('button', { name: 'Confirm' })).toBeInViewport();
    await fit(page, 320, 568, true);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator('.details').getByLabel('Track strength')).toBeChecked();
    await expect(page.locator('.details').getByLabel('Track infusions')).not.toBeChecked();
    await expect(page.getByLabel('Lemon 20', { exact: true })).toBeChecked();
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(page.locator('.picks').getByLabel('Track strength')).toBeChecked();
    await expect(page.locator('.picks').getByLabel('Track infusions')).not.toBeChecked();
    await page.getByText('Confirm', { exact: true }).tap();
    await page.locator('.tray .disclose').tap();
    await page.getByLabel('Remove Lemon · Infusion 20', { exact: true }).tap();
    // Populate the compact tray through the same family choices a phone exposes.
    await expect(browser.getByRole('combobox')).toHaveCount(0);
    const families = page.locator('[data-tier=family]');
    const active = page.locator('[data-tier=family][aria-pressed=true]');

    if (await active.count()) await active.press('Enter');

    let remaining = 40;

    for (let index = 1; remaining > 0 && index <= 16; index++) {
      await families.nth(index - 1).press('Enter');
      const selected = await browser.locator('[data-strength-id]').evaluateAll((nodes, count) => {
        const targets = nodes.slice(0, count);
        targets.forEach((node) => node.click());
        return targets.length;
      }, remaining);
      remaining -= selected;
    }

    expect(remaining).toBe(0);
    await active.press('Enter');
    await expect(browser).toHaveCount(0);
    await expect(page.locator('.tray button')).toHaveCount(40);
    const last = page.locator('.tray button').last();
    await last.tap();
    await expect(page.locator('.tray button')).toHaveCount(39);
    await page.locator('.switch').tap();
    await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
    await fit(page, 740, 360, true);
    await page.locator('.switch').tap();
    await page.getByLabel('Open menu').tap();
    await page.getByLabel('Close', { exact: true }).tap();
    await page.getByRole('button', { name: 'Open menu' }).tap();
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();
    await page.touchscreen.tap(600, 150);
    await expect(page.locator('.drawer')).toHaveCount(0);
    await expect(page.locator('.tray button')).toHaveCount(39);
  });
});

test('short screens keep long profile details and all drawer destinations accessible', async ({
  page,
  browserName,
}) => {
  await member(page);
  const name = 'Олександр'.repeat(24);
  await page.route(pattern('session/'), (r) =>
    respond(r, session(name, { email: 'a'.repeat(120) + '@example.test' })),
  );
  await page.setViewportSize({ width: 320, height: 230 });
  await page.goto('/');
  const profile = page.locator('header').getByLabel('Profile menu');
  await profile.click();
  await expect(page.getByText(name)).toBeVisible();
  expect(await page.locator('.account').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const logout = page.getByRole('menuitem', { name: 'Sign out' });
  await logout.focus();
  await expect(logout).toBeInViewport();
  await expect(profile).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(profile).toBeFocused();
  await page.setViewportSize({ width: 320, height: 180 });

  if (browserName === 'chromium') {
    const device = await page.context().newCDPSession(page);
    await device.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 36 } });
  }

  await page.getByLabel('Open menu').click();
  await expect(page.locator('nav > a')).toHaveText(['Tasting history', 'My teas']);
  await expect(page.locator('nav')).not.toContainText(
    /Trash|Library|Account|Settings|Local drafts/,
  );
  const drawer = page.locator('.drawer');

  if (browserName === 'chromium') {
    await expect(drawer.locator('nav > :last-child')).toHaveCSS('padding-bottom', '36px');
  }

  expect(await drawer.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const teas = page.getByRole('link', { name: 'My teas' });
  await teas.scrollIntoViewIfNeeded();
  await expect(teas).toBeInViewport({ ratio: 1 });

  for (const link of await drawer.locator('[data-layout="drawer"] a').all()) {
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeInViewport({ ratio: 1 });
  }

  expect(await drawer.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  const close = drawer.getByRole('button', { name: 'Close' });
  await close.scrollIntoViewIfNeeded();
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.click();
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
});
