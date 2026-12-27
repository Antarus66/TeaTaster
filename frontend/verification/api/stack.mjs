import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';

const execute = promisify(execFile);

// Never inherit Compose settings, provider credentials or the developer's dotenv file.
export async function compose(project, args, { timeout = 60000, signal } = {}) {
  if (!/^tea-api-[a-f0-9]{32}$/.test(project)) throw Error('Expected a new API verification stack');

  const { PATH, HOME, DOCKER_CONFIG, DOCKER_CONTEXT, TMPDIR } = process.env;
  const { stdout } = await execute(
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
      'compose.test.yaml',
      ...args,
    ],
    {
      cwd: '..',
      env: {
        PATH,
        HOME,
        DOCKER_CONFIG,
        DOCKER_CONTEXT,
        TMPDIR,
        PORT: '0',
        FEATURE_FLAGS_FILE: process.env.TEA_TEST_FLAGS === 'on' ? 'tea/tests/flags.json' : '',
      },
      maxBuffer: 8 * 1024 * 1024,
      timeout,
      signal,
    },
  );
  return stdout.trim();
}

export async function originFor(project, signal) {
  const binding = await compose(project, ['port', 'gateway', '80'], { signal });

  if (!/^127\.0\.0\.1:[1-9]\d{0,4}$/.test(binding)) {
    throw Error('Expected an isolated loopback port');
  }

  return 'http://' + binding;
}

export async function waitForGateway(project, signal) {
  const origin = await originFor(project, signal);

  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await fetch(origin + '/api/v1/ready/', {
      signal: AbortSignal.any([signal, AbortSignal.timeout(2000)]),
      redirect: 'error',
    }).catch(() => undefined);

    if (response?.ok && (await response.json()).ready === true) return new URL(origin).port;

    await delay(1000, undefined, { signal });
  }

  throw Error('Disposable gateway did not become ready');
}
