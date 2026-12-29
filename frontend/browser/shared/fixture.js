const { login } = require('#browser/shared/login.js');
const { respond } = require('#browser/shared/api/mocks.js');
const { endpoint, dataOf, accept, pattern } = require('#browser/shared/api/protocol.js');

function readResponse(page, path, params) {
  return page.request.get(endpoint(path), { params, headers: { Accept: accept }, maxRedirects: 0 });
}

async function read(page, path) {
  return dataOf(await readResponse(page, path));
}

// Setup and independent assertions use direct requests. UI actions must use the app.
async function send(page, path, method, data, etag) {
  const session = await read(page, 'session/');
  const headers = { Accept: accept, 'X-CSRFToken': session.csrf };

  if (etag) headers['If-Match'] = etag;

  return page.request.fetch(endpoint(path), { method, headers, data, maxRedirects: 0 });
}

async function write(page, path, data = {}, method = 'POST') {
  let etag;

  if (method === 'PATCH') {
    const response = await readResponse(page, path);
    etag = response.headers().etag;

    if (!response.ok() || !etag) throw Error('Missing fixture target proof');
  }

  return dataOf(await send(page, path, method, data, etag));
}

async function issue(page, path) {
  const target = path + 'sharing/';
  const current = await readResponse(page, target);
  const proof = current.headers().etag;

  if (!current.ok() || !proof) throw Error('Cannot read sharing state');

  const issued = await send(page, target, 'PATCH', { enabled: true }, proof);
  return dataOf(issued);
}

async function move(page, path, state) {
  return write(page, path + 'state/', { state }, 'PATCH');
}

async function edition(page, key) {
  const current = await read(page, 'wheels/current/');

  if (!key || current.edition.key === key) return current;

  const { id } = current.alternatives.find((item) => item.key === key);
  const pinned = await read(page, 'wheels/' + id + '/');
  return {
    ...pinned,
    alternatives: current.alternatives,
    previews: current.previews,
    premium_order: current.premium_order,
  };
}

async function wheelDefault(page, key) {
  const wheel = await edition(page, key);
  await page.route(pattern('wheels/current/'), (route) => respond(route, wheel));
  return wheel;
}

function roomDefault(page) {
  return wheelDefault(page, 'room');
}

async function fixture(page, provider = 'github', rated = false, wheelKey, prepare) {
  await page.goto('/');
  await login(page, provider);

  if (prepare) await prepare(page);

  const get = (path) => read(page, path);
  const wheel = await edition(page, wheelKey);
  const nodes = (parent) => parent.children.flatMap((n) => (n.children ? nodes(n) : [n]));
  const leaf = (name) => nodes(wheel.root).find((n) => n.en === name).id;
  const name = 'Mist ' + Date.now();
  const lemon = leaf('Lemon');
  const intensities = (level) => (rated ? { [lemon]: level } : undefined);
  const { id } = await write(page, 'tastings/', {
    inline: { name, type: (await get('tea-types/'))[0].id, producer: 'Farm' },
    wheel: wheel.id,
    draft_id: require('node:crypto').randomUUID(),
    started_at: new Date().toISOString(),
    notes: 'Private notes about plum',
    rating: 3,
    tracking: true,
    groups: [
      { number: 1, picks: [lemon], temperature: 80, intensities: intensities(4) },
      { number: 3, picks: [lemon, leaf('Rose')], intensities: intensities(2) },
    ],
  });

  return { id, name, get, wheel, path: '/tastings/' + id };
}

async function allTeas(page) {
  const rows = [];
  let cursor = null;

  do {
    const response = await readResponse(page, 'teas/', cursor ? { cursor } : {});
    const data = await dataOf(response);
    rows.push(...data.results);
    cursor = data.next;
  } while (cursor);

  return rows;
}

module.exports = {
  fixture,
  wheelDefault,
  roomDefault,
  readResponse,
  read,
  send,
  write,
  issue,
  move,
  allTeas,
};
