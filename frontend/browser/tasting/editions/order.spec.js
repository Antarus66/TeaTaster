const { enableStyles } = require('#browser/profile/styleFlag.js');
const { test, expect } = require('#browser/shared/api/traffic.js');
const { read, fixture, issue } = require('#browser/shared/fixture.js');

const catalog = '/admin/tea/wheel/availability/';
const handle = (page, name) =>
  page.getByRole('button', { name: new RegExp('^Move · ' + name + ' ·') });
const toggle = (page, name) => page.getByRole('switch', { name });
const section = (page, name) => page.getByRole('region', { name }).getByRole('switch');
const names = (handles) =>
  handles.evaluateAll((rows) => rows.map((row) => row.getAttribute('aria-label')));

async function administration(newPage) {
  const page = await newPage({
    hasTouch: true,
    viewport: { width: 1440, height: 950 },
    reducedMotion: 'reduce',
  });
  await page.goto(catalog);
  await page.locator('#id_username').fill('browser-admin');
  await page.locator('#id_password').fill(process.env.TEST_ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('switch')).toHaveCount(9);
  return page;
}

async function commit(page, action, status = 204) {
  const response = page.waitForResponse(
    (r) => r.request().method() === 'POST' && new URL(r.url()).pathname === catalog,
  );
  await action();
  expect((await response).status()).toBe(status);

  if (status === 204) await expect(page.getByText(/Order saved/)).toBeVisible();
}

async function touchDrag(page, from, to) {
  const client = await page.context().newCDPSession(page);
  const a = await from.boundingBox();
  const b = await to.boundingBox();
  const send = (type, touchPoints) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints });
  await send('touchStart', [{ x: a.x + 15, y: a.y + 15 }]);

  for (let i = 1; i <= 8; i++) {
    await send('touchMove', [{ x: a.x + 15, y: a.y + 15 + ((b.y - a.y) * i) / 8 }]);
  }

  await expect(page.locator('[data-insert]')).toHaveCount(1);
  await send('touchEnd', []);
  await client.detach();
}

async function restore(page, original) {
  await page.goto(catalog);
  const ripple = toggle(page, 'Ripple pools');

  if (!(await ripple.isChecked())) await ripple.click();

  await expect(ripple).toBeChecked();

  for (const [name, order] of original) {
    for (const [index, entry] of order.entries()) {
      const current = await names(section(page, name));

      if (current[index] !== entry) {
        await commit(page, async () => {
          await handle(page, entry).click();
          await handle(page, current[index]).click();
        });
      }
    }

    expect(await names(section(page, name))).toEqual(order);
  }
}

async function currentDraft(page) {
  await enableStyles(page);
  await page.goto('/new-degustation');
  const trigger = page.locator('[data-trigger=gallery]');
  const gallery = page.getByRole('dialog');
  await trigger.click();
  await gallery.locator('[data-choose=cloudy-mountains]').click();
  await expect(trigger).toHaveAccessibleName(/Cloudy Mountains/);
  await page.locator('[data-ring=outer][aria-label=Lemon]').press('3');
  await expect(page.locator('.tray [data-intensity]')).toHaveText('3');
  await page.getByRole('tab', { name: 'Taste profile' }).click();
  await expect(page.locator('[data-ready="2d"]')).toBeVisible();
  const draft = () => page.evaluate(() => localStorage.getItem('tea.drafts'));
  const before = await draft();
  expect(JSON.parse(before).slots.guest[0].wheel.edition.key).toBe('cloudy-mountains');
  return { trigger, gallery, draft, before };
}

test('two picker groups persist across drag, touch, conflicting edits and independent tastings', async ({
  page,
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  test.setTimeout(100000);
  const admin = await administration(newPage);
  const free = section(admin, 'Free wheels');
  const paid = section(admin, 'Premium wheels');
  const original = [
    ['Free wheels', await names(free)],
    ['Premium wheels', await names(paid)],
  ];
  const citrus = handle(admin, 'Citrus');
  const shino = handle(admin, 'Shino');
  const ripple = handle(admin, 'Ripple pools');
  const cup = handle(admin, 'Glazed Cup');
  const { trigger, gallery, draft, before } = await currentDraft(page);
  const owner = await newPage();
  const saved = await fixture(owner, 'github', true, 'cloudy-mountains');
  const resource = 'tastings/' + saved.id + '/';
  const shared = await issue(owner, resource);
  const publicPath = 'public/tastings/' + shared.path.split('/').at(-1) + '/';
  const detail = await saved.get(resource);
  const visitor = await newPage();
  const snapshot = await read(visitor, publicPath);
  const stale = await newPage({ storageState: await admin.context().storageState() });
  await stale.goto(catalog);
  await expect(handle(stale, 'Shino')).toBeVisible();
  const posts = [];
  admin.on('request', (req) => {
    if (req.method() === 'POST') posts.push(req.method());
  });
  try {
    await expect(admin.getByRole('region', { name: /^(Free|Premium) wheels$/ })).toHaveCount(2);
    await citrus.dragTo(cup);
    await citrus.click();
    await citrus.press('Escape');
    await shino.press('ArrowUp');
    expect(posts).toEqual([]);
    await commit(admin, () => citrus.dragTo(shino));
    await expect(citrus).toBeFocused();
    expect(posts).toHaveLength(1);
    await admin.reload();
    const moved = ['Citrus', 'Shino', 'Tea Room', 'Cloudy Mountains'];
    await expect(citrus).toHaveAccessibleName(/1\/4/);
    expect(await names(free)).toEqual(moved);
    await expect(toggle(admin, 'Shino')).toBeDisabled();
    await expect(admin.getByRole('status').filter({ hasText: ' / ' })).toContainText('9 / 9');
    const refreshed = stale.waitForResponse(
      (r) => r.request().method() === 'GET' && new URL(r.url()).pathname === catalog,
    );
    await commit(stale, () => handle(stale, 'Shino').press('ArrowDown'), 409);
    expect((await refreshed).status()).toBe(200);
    await expect(stale.getByRole('alert')).toContainText('changed elsewhere');
    expect(await names(section(stale, 'Free wheels'))).toEqual(moved);
    await commit(admin, () => handle(admin, 'Lotus folio').press('ArrowUp'));
    await toggle(admin, 'Ripple pools').click();
    await expect(ripple).toHaveText('–');
    await admin.setViewportSize({ width: 390, height: 844 });
    const lotus = handle(admin, 'Lotus folio');
    await ripple.scrollIntoViewIfNeeded();
    await commit(admin, () => touchDrag(admin, ripple, lotus));
    await trigger.click();
    await expect(gallery.locator('[data-style=lotus]')).toBeVisible();
    await expect(gallery.locator('[data-style=ripple]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(gallery).toHaveCount(0);
    await toggle(admin, 'Ripple pools').click();
    await expect(ripple).toHaveAccessibleName(/1\/5/);
    await admin.reload();
    await expect(ripple).toHaveAccessibleName(/1\/5/);
    expect((await names(paid)).slice(0, 3)).toEqual(['Ripple pools', 'Lotus folio', 'Glazed Cup']);
    const fresh = await newPage();
    await enableStyles(fresh);
    await fresh.goto('/new-degustation');
    await expect(fresh.locator('[data-trigger=gallery]')).toHaveAccessibleName(/Shino/);

    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await trigger.click();
      await expect(gallery.locator('[data-style]')).toHaveCount(9);
      const sequence = await gallery
        .locator('[data-style]')
        .evaluateAll((nodes) => nodes.map((node) => node.dataset.style));
      expect(sequence).toEqual([
        'citrus',
        'shino',
        'classic',
        'cloudy-mountains',
        'ripple',
        'lotus',
        'minimalist',
        'brush',
        'folds',
      ]);
      await expect(gallery.locator('[data-choose=cloudy-mountains]')).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await gallery.locator('[data-style=ripple]').click();
      await expect(gallery.getByRole('heading', { name: 'Ripple pools' })).toBeVisible();
      await expect(gallery.getByRole('tab', { name: 'Full wheel', exact: true })).toHaveAttribute(
        'aria-selected',
        'true',
      );
      await expect(gallery.locator('[data-sample]')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(page.locator('[data-ready="2d"]')).toBeVisible();
      expect(await draft()).toBe(before);
    }

    await trigger.click();
    await gallery.locator('[data-choose=citrus]').click();
    await expect(trigger).toHaveAccessibleName(/Citrus/);
    expect(await saved.get(resource)).toEqual(detail);
    expect(await read(visitor, publicPath)).toEqual(snapshot);
  } finally {
    await restore(admin, original);
  }
});

test('rejects a denied save and requires refresh after an unconfirmed response', async ({
  newPage,
}) => {
  test.skip(!process.env.MOCK_OAUTH || !process.env.TEST_ADMIN_PASSWORD);
  const admin = await administration(newPage);
  const citrus = handle(admin, 'Citrus');
  const persisted = await read(admin, 'wheels/current/');
  await admin.route('**' + catalog, (route) => route.fulfill({ status: 403 }), { times: 1 });
  await citrus.press('ArrowUp');
  await expect(admin.getByRole('alert')).toContainText('Order not saved');
  await expect(citrus).toHaveAccessibleName(/4\/4/);
  await admin.route(
    '**' + catalog,
    (route) => route.fulfill({ status: 302, headers: { Location: '/admin/login/' } }),
    { times: 1 },
  );
  await citrus.press('ArrowUp');
  await expect(admin.getByRole('alert')).toContainText('Save unconfirmed');
  await expect(citrus).toHaveAttribute('aria-disabled', 'true');
  await admin.getByRole('button', { name: 'Refresh' }).click();
  await expect(citrus).toHaveAttribute('aria-disabled', 'false');
  expect(await read(admin, 'wheels/current/')).toEqual(persisted);
});
