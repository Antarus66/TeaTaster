const { randomUUID } = require('node:crypto');

// Reuse a namespace only for contexts within the same test attempt.
function createNamespace() {
  return randomUUID().replaceAll('-', '');
}

async function isolateContext(context, baseURL, namespace) {
  const origin = new URL(baseURL);

  if (
    origin.protocol !== 'http:' ||
    origin.hostname !== '127.0.0.1' ||
    !origin.port ||
    !/^[0-9a-f]{32}$/.test(namespace)
  ) {
    throw Error('Expected a loopback gateway and an isolated fixture namespace');
  }

  await context.route('**/accounts/*/login/callback/**', async (route) => {
    const url = new URL(route.request().url());

    if (url.origin !== origin.origin || url.searchParams.get('code') !== 'fixture') {
      return route.fallback();
    }

    url.searchParams.set('code', 'fixture-' + namespace);
    await route.continue({ url: url.toString() });
  });
}

module.exports = { createNamespace, isolateContext };
