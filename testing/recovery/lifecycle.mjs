import { strict as assert } from 'node:assert';

export function exactDraft(records, draft) {
  assert.ok(draft.owner && draft.id && draft.revision > 0 && !draft.pending);
  assert.deepEqual(records, [draft]);
}

export function checkTea(rows, tea) {
  assert.deepEqual(
    rows.filter((item) => item.name === tea.name).map(({ id }) => id),
    [tea.id],
  );
}

export function confirmation(page, id) {
  assert.equal(page.next, null);
  assert.deepEqual(
    page.results.map((item) => item.id),
    [id],
  );
  const version = page.results[0].entry_version;
  assert.match(version, /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/);
  return { ids: [id], entry_versions: { [id]: version } };
}

// Independent fixture operations use ordinary JSON through the same HTTP origin.
function fixture(page, owner, version = 'v2') {
  const request = page.request;
  const root = '/api/' + version + '/';
  const options = { headers: { Accept: 'application/json' }, maxRedirects: 0 };

  async function get(path, status = 200) {
    const response = await request.get(root + path, options);
    assert.equal(response.status(), status);
    return response;
  }

  async function read(path) {
    return (await get(path)).json();
  }

  async function write(path, data, status, method = 'POST') {
    const session = await read('session/');
    assert.equal(session.user.id, owner);
    const headers = { ...options.headers, 'X-CSRFToken': session.csrf };

    if (method === 'PATCH') {
      const tag = (await get(path)).headers().etag;
      assert.match(tag, /^"[^"]+"$/);
      headers['If-Match'] = tag;
    }

    const response = await request.fetch(root + path, { method, headers, data, maxRedirects: 0 });
    assert.equal(response.status(), status);
    if (status === 200) return response.json();
  }

  return { get, read, write };
}

async function anonymous(page, version, path, status) {
  assert.match(path, /^\/share\/[a-zA-Z0-9_-]+$/);
  const target = '/api/' + version + '/public/tastings/' + path.slice('/share/'.length) + '/';
  const response = await fetch(new URL(target, page.url()), {
    redirect: 'manual',
    credentials: 'omit',
  });
  assert.equal(response.status, status);
  if (status === 200) return response.json();
}

export async function withdraw(page, owner, id) {
  const { read, write } = fixture(page, owner);
  const path = 'tastings/' + id + '/';
  const { tea, notes } = await read(path);
  const grant = (data) => write(path + 'sharing/', data, 200, 'PATCH');
  const link = await grant({ enabled: true });
  assert.equal(link.include_notes, false);
  await grant({ include_notes: true });
  assert.equal((await anonymous(page, 'v2', link.path, 200)).notes, notes);
  assert.deepEqual(await grant({ enabled: false }), {
    enabled: false,
    include_notes: false,
    path: null,
  });
  await anonymous(page, 'v2', link.path, 404);
  await write(path + 'state/', { state: 'trashed' }, 200, 'PATCH');
  const original = confirmation(await read('trash/'), id);
  return { tea, id, original, withdrawn: link.path };
}

export async function replaceEntry(page, owner, { id, original, withdrawn }) {
  const { read, write } = fixture(page, owner, 'v1');
  const path = 'tastings/' + id + '/';
  assert.deepEqual(confirmation(await read('trash/'), id), original);
  await write(path + 'restore/', {}, 204);
  await anonymous(page, 'v1', withdrawn, 404);
  const grant = await read(path + 'share/');
  assert.equal(grant.path, null);
  assert.equal(grant.include_notes, false);
  await write(path + 'trash/', {}, 204);
  const fresh = confirmation(await read('trash/'), id);
  assert.notDeepEqual(fresh, original);
  await write('trash/empty/', { ids: [id] }, 400);
  await write('trash/empty/', original, 409);
  assert.deepEqual(confirmation(await read('trash/'), id), fresh);
  return fresh;
}

export async function checkReplay(page, owner, saved, body) {
  const { read, get, write } = fixture(page, owner);
  await write('tastings/', { ...body, notes: 'Changed submission' }, 409);
  await get('tastings/' + saved.id + '/', 404);
  await anonymous(page, 'v2', saved.withdrawn, 404);
  assert.deepEqual(await read('trash/'), { results: [], next: null });
  const teas = [];
  let path = 'teas/';
  while (path) {
    const page = await read(path);
    teas.push(...page.results);
    path = page.next ? 'teas/?cursor=' + encodeURIComponent(page.next) : '';
  }
  checkTea(teas, saved.tea);
  assert.equal((await read('tastings/?name=' + encodeURIComponent(saved.tea.name))).total, 0);
}
