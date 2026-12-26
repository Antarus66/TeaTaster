const { login } = require('#browser/shared/login.js');

async function write(page, path, data = {}, method = 'POST') {
  const session = await (await page.request.get('/api/v1/session/')).json();
  const headers = { 'X-CSRFToken': session.csrf };

  if (path.endsWith('/share/')) {
    const grant = await page.request.get('/api/v1/' + path);
    const etag = grant.headers().etag;

    if (!grant.ok() || !etag) throw Error('Cannot read sharing state');

    headers['If-Match'] = etag;
  }

  const res = await page.request.fetch('/api/v1/' + path, {
    method,
    headers,
    data,
  });

  if (!res.ok()) throw Error(await res.text());

  return res.status() === 204 ? null : res.json();
}

async function fixture(page, provider = 'github', rated = false) {
  await page.goto('/');
  await login(page, provider);
  const get = async (path) => (await page.request.get('/api/v1/' + path)).json();
  const wheel = await get('wheels/current/');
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
    notes: 'Plum',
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
    const response = await page.request.get('/api/v1/teas/', { params: cursor ? { cursor } : {} });

    if (!response.ok()) throw Error('Could not read teas');

    const data = await response.json();
    rows.push(...data.results);
    cursor = data.next;
  } while (cursor);

  return rows;
}

module.exports = { fixture, write, allTeas };
