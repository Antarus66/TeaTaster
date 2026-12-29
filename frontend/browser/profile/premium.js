const { execFileSync } = require('node:child_process');
const { read } = require('#browser/shared/fixture.js');

const enabled = process.env.TEA_TEST_FLAGS === 'on';
const grants = new WeakMap();

// Only operate on the explicit mock OAuth project for this test gateway.
function change(action, identity) {
  const project = process.env.TEA_TEST_PROJECT;
  const origin = new URL(process.env.BASE_URL);

  if (
    !enabled ||
    process.env.MOCK_OAUTH !== '1' ||
    !project ||
    origin.hostname !== '127.0.0.1' ||
    !origin.port
  ) {
    throw Error('A loopback Compose test project is required for premium journeys.');
  }

  const compose = (...args) =>
    execFileSync(
      'docker',
      ['compose', '-p', project, '-f', '../compose.yaml', '-f', '../compose.test.yaml', ...args],
      { encoding: 'utf8' },
    ).trim();

  if (compose('port', 'gateway', '80') !== origin.host) throw Error('Unexpected test gateway');

  compose('exec', '-T', 'api', 'test', '-f', '/app/mock_wsgi.py');
  compose('exec', '-T', 'api', 'python', 'manage.py', 'tasting_styles', action, identity);
}

async function grant(page) {
  if (!enabled) return;

  const { user } = await read(page, 'session/');

  if (user.premium_styles) return;

  grants.set(page, user.id);
  change('grant', user.id);
}

function revoke({ page }) {
  const identity = grants.get(page);

  if (!identity) return;

  change('revoke', identity);
  grants.delete(page);
}

module.exports = { enabled, grant, revoke };
