const { test: base, expect } = require('@playwright/test');
const { version, vendor, accept, endpoint } = require('#browser/shared/api/protocol.js');

const { createNamespace, isolateContext } = require('#browser/shared/isolation/index.js');
const { plan } = require('#verification/api/coverage.mjs');

const supported = new Set(
  plan
    .filter((row) => row.path.startsWith(endpoint('')) && row.outcome !== 'protocol')
    .map((row) => row.method + ' ' + row.path),
);

function product(path) {
  return path.startsWith('/api/') && !/^\/api\/v1\/(ready|schema|swagger|redoc)\/$/.test(path);
}

function requestViolation(request, origin) {
  const url = new URL(request.url());

  if (!product(url.pathname)) return;

  if (url.origin !== origin || !url.pathname.startsWith(endpoint(''))) {
    return 'Unapproved product origin or version';
  }

  if (!operation(request)) return 'Unrecognized product operation';

  if (request.headers().accept?.split(',')[0].trim() !== vendor) {
    return 'Missing negotiated Accept';
  }
}

// Never retain concrete IDs, tokens, query strings, proof values or bodies.
function operation(request) {
  const { pathname } = new URL(request.url());

  if (!product(pathname)) return;

  const path = pathname
    .replace(/\/public\/tastings\/[^/]+\/$/, '/public/tastings/{token}/')
    .replace(/\/[0-9]+\//, '/{id}/');

  const name = request.method() + ' ' + path;
  return supported.has(name) ? name : undefined;
}

const test = base.extend({
  apiTraffic: [
    async ({ context, baseURL }, provide, info) => {
      const origin = new URL(baseURL).origin;
      const issues = new Set();
      const calls = new Map();
      const namespace = process.env.TEA_ISOLATE_BROWSER_ACCOUNTS === '1' && createNamespace();

      if (namespace && process.env.MOCK_OAUTH !== '1') {
        throw Error('Browser identity isolation requires the disposable mock gateway');
      }

      async function observe(target) {
        if (namespace) await isolateContext(target, baseURL, namespace);

        target.on('request', (request) => {
          const violation = requestViolation(request, origin);

          if (violation) issues.add(violation);

          const name = operation(request);

          if (name) calls.set(request, { operation: name });
        });
        target.on('response', (response) => {
          const call = calls.get(response.request());

          if (!call) return;

          call.status = response.status();
          const type = response.headers()['content-type']?.split(';')[0];
          call.media = [vendor, 'application/json', 'application/problem+json'].includes(type)
            ? type
            : null;

          if (response.ok() && response.status() !== 204 && type !== accept) {
            issues.add('Unexpected product success media');
          }
        });
        await target.route('**/api/**', (route) =>
          requestViolation(route.request(), origin)
            ? route.abort('blockedbyclient')
            : route.fallback(),
        );
      }

      await observe(context);
      await provide(observe);
      info.annotations.push({
        type: 'api-traffic',
        description: JSON.stringify({ version, calls: [...calls.values()] }),
      });
      expect([...issues], 'Unexpected product API traffic').toEqual([]);
    },
    { auto: true },
  ],
  newPage: async ({ browser, apiTraffic }, provide) => {
    await provide(async (options) => {
      const page = await browser.newPage(options);
      await apiTraffic(page.context());
      return page;
    });
  },
});

module.exports = { test, expect };
