const { randomUUID } = require('node:crypto');

// Reuse a namespace only for contexts within the same test attempt.
function createNamespace() {
  return randomUUID().replaceAll('-', '');
}

const identities = new WeakMap();

function isolateContext(context, baseURL, namespace) {
  const origin = new URL(baseURL);

  if (
    origin.protocol !== 'http:' ||
    origin.hostname !== '127.0.0.1' ||
    !origin.port ||
    !/^[0-9a-f]{32}$/.test(namespace)
  ) {
    throw Error('Expected a loopback gateway and an isolated fixture namespace');
  }

  identities.set(context, { origin: origin.origin, namespace });
}

function fixtureCode(context, callback) {
  const identity = identities.get(context);

  if (!identity) return 'fixture';

  if (
    callback.origin !== identity.origin ||
    !/^\/accounts\/(github|google|facebook)\/login\/callback\/$/.test(callback.pathname)
  ) {
    throw Error('Isolated fixture callback must target the local gateway');
  }

  return 'fixture-' + identity.namespace;
}

module.exports = { createNamespace, isolateContext, fixtureCode };
