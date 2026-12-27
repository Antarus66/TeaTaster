import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = realpathSync(fileURLToPath(new URL('../..', import.meta.url)));
const files = ['compose.yaml', 'compose.test.yaml'];

function docker(args, version) {
  return execFileSync('docker', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 120_000,
    env: { ...process.env, PORT: '0', TEA_API_VERSION: version },
  }).trim();
}

function checkStack(id) {
  const format = '{{index .Config.Labels "com.docker.compose.project.config_files"}}';
  const config = docker(['inspect', '--format', format, id]);

  if (config !== files.map((name) => root + '/' + name).join(',')) {
    throw Error('Expected the disposable browser stack from this checkout');
  }
}

async function ready(origin, version) {
  const until = Date.now() + 90_000;
  while (Date.now() < until) {
    try {
      const response = await fetch(origin + '/new-degustation', {
        signal: AbortSignal.timeout(10_000),
        redirect: 'manual',
      });
      const html = await response.text();

      if (response.ok && html.includes('data-tea-api="' + version + '"')) return;
    } catch {
      // The previous upstream disappears before nginx reloads.
    }

    await delay(500);
  }

  throw Error('Expected selected web version through the original gateway');
}

export async function connect(project) {
  if (!project || !/^[a-z0-9][a-z0-9_-]*$/.test(project)) {
    throw Error('Pass the disposable Compose project name');
  }

  const args = [
    'compose',
    '--env-file',
    '/dev/null',
    '-p',
    project,
    ...files.flatMap((f) => ['-f', f]),
  ];
  const compose = (...cmd) => docker([...args, ...cmd], 'v2');
  const id = (service) => compose('ps', '-q', service);
  const port = () => compose('port', 'gateway', '80');
  const upstreams = () => ['api', 'db', 'gateway'].map(id);
  const keep = upstreams();
  const address = port();

  for (const container of [...keep, id('web')]) checkStack(container);

  if (!/^127\.0\.0\.1:\d+$/.test(address)) throw Error('Expected a loopback gateway');

  if (compose('exec', '-T', 'web', 'printenv', 'TEA_API_VERSION') !== 'v2') {
    throw Error('Expected to start on v2');
  }

  const origin = 'http://' + address;
  await ready(origin, 'v2');

  async function select(version) {
    const before = id('web');
    docker([...args, 'up', '--no-deps', '--force-recreate', '-d', 'web'], version);

    if (
      before === id('web') ||
      port() !== address ||
      upstreams().some((next, i) => next !== keep[i])
    ) {
      throw Error('Expected only the web container to change');
    }

    compose('exec', '-T', 'gateway', 'nginx', '-s', 'reload');
    await ready(origin, version);
  }

  return { origin, select };
}
