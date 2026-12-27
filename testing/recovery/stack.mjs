import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = realpathSync(fileURLToPath(new URL('../..', import.meta.url)));
const protectedRelease = '5bfebf322192629e5f1f7eea5fdb62735a4b1a11';
const files = ['compose.yaml', 'gateway.conf', 'frontend', 'backend', 'testing/mock_wsgi.py'];

function extract(temporary, revision) {
  const directory = join(temporary, revision);
  const archive = directory + '.tar';
  mkdirSync(directory);
  execFileSync('git', ['archive', '-o', archive, revision, '--', ...files], { cwd: root });
  execFileSync('tar', ['-xf', archive, '-C', directory]);
  rmSync(archive);
  return directory;
}

async function ready(origin, version) {
  const until = Date.now() + 90_000;
  while (Date.now() < until) {
    try {
      const options = { signal: AbortSignal.timeout(10_000), redirect: 'manual' };
      const response = await fetch(origin + '/new-degustation', options);
      const html = await response.text();
      const session = await fetch(origin + '/api/v1/session/', options);
      const selected =
        version === 'v1' ? html.includes('data-tea-api="v1"') : !html.includes('data-tea-api=');
      if (
        response.ok &&
        html.includes('__NEXT_DATA__') &&
        selected &&
        session.status === (version === 'v1' ? 200 : 404)
      )
        return;
    } catch {
      // The old upstream disappears before nginx reloads.
    }
    await delay(500);
  }
  throw Error('Expected selected release through the original gateway');
}

// One random project owns all disposable state. Build exclusively from tracked
// inputs so local credentials and Compose overrides cannot enter either release.
export async function withStack(rehearse) {
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  }).trim();
  assert.equal(
    execFileSync('git', ['status', '--porcelain', '--', ...files], { cwd: root, encoding: 'utf8' }),
    '',
  );
  const project = 'tea-recovery-' + randomUUID();
  const temporary = realpathSync(mkdtempSync(join(tmpdir(), 'tea-recovery-')));
  const config = join(temporary, 'gateway.conf');
  const overlay = join(temporary, 'recovery.yaml');
  const env = { PORT: '0', TEA_API_VERSION: 'v1' };
  for (const key of ['PATH', 'HOME', 'DOCKER_CONFIG', 'DOCKER_CONTEXT', 'TMPDIR']) {
    if (process.env[key]) env[key] = process.env[key];
  }

  const compose = (cwd, ...args) =>
    execFileSync(
      'docker',
      [
        'compose',
        '--env-file',
        '/dev/null',
        '-p',
        project,
        '-f',
        'compose.yaml',
        '-f',
        overlay,
        ...args,
      ],
      {
        cwd,
        env,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 420_000,
        maxBuffer: 16_000_000,
      },
    ).trim();

  try {
    const current = extract(temporary, revision);
    const dual = extract(temporary, protectedRelease);
    // Keep a single bind mount and replace its contents without changing its inode.
    copyFileSync(join(current, 'gateway.conf'), config);
    writeFileSync(
      overlay,
      JSON.stringify({
        services: {
          api: {
            command: 'gunicorn mock_wsgi -b 0.0.0.0:8000',
            volumes: ['./testing/mock_wsgi.py:/app/mock_wsgi.py:ro'],
          },
          web: { build: { args: { NEXT_PUBLIC_API_VALIDATION: 'strict' } } },
          gateway: { volumes: [config + ':/etc/nginx/conf.d/default.conf:ro'] },
        },
      }),
    );
    console.log('Rehearsing releases', revision, protectedRelease);
    try {
      compose(current, 'up', '-d', '--build', '--wait', 'gateway');
      const port = () => compose(current, 'port', 'gateway', '80');
      const ids = (...services) => services.map((name) => compose(current, 'ps', '-q', name));
      const address = port();
      assert.match(address, /^127\.0\.0\.1:\d+$/);
      const origin = 'http://' + address;
      const keep = ids('db', 'gateway');
      assert.ok(keep.every(Boolean));
      await ready(origin, 'v2');

      async function select(version) {
        const source = version === 'v1' ? dual : current;
        const previous = ids('api', 'web');
        compose(
          source,
          'up',
          '--build',
          '--no-deps',
          '--force-recreate',
          '-d',
          '--wait',
          'api',
          'web',
        );
        assert.ok(ids('api', 'web').every((id, i) => id && id !== previous[i]));
        assert.deepEqual(ids('db', 'gateway'), keep);
        assert.equal(port(), address);
        copyFileSync(join(source, 'gateway.conf'), config);
        compose(source, 'exec', '-T', 'gateway', 'nginx', '-t');
        compose(source, 'exec', '-T', 'gateway', 'nginx', '-s', 'reload');
        await ready(origin, version);
      }

      await rehearse({ origin, select });
    } finally {
      compose(current, 'down', '-v', '--remove-orphans', '--rmi', 'local');
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}
