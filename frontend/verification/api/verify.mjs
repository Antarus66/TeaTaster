import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

import { candidate } from '#verification/api/candidate.mjs';
import { checkEvidence, requireStrict } from '#verification/api/coverage.mjs';
import { checkRetired } from '#verification/api/live/retired.mjs';
import { compose, waitForGateway } from '#verification/api/stack.mjs';

const project = 'tea-api-' + randomUUID().replaceAll('-', '');
const report = 'test-results/api-contract.json';
const temporary = 'test-results/' + project + '.json';
const controller = new AbortController();
const { signal } = controller;

for (const name of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(name, () => controller.abort());
}

function run(command, args, env = {}, timeout = 180000) {
  signal.throwIfAborted();

  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env: { ...process.env, NEXT_PUBLIC_API_VALIDATION: 'strict', ...env },
      stdio: 'inherit',
      signal,
      timeout,
    });
    child.on('error', reject);
    child.on('close', (code) =>
      code === 0 ? resolve() : reject(Error('Verification step failed')),
    );
  });
}

let stage = 'preflight';

async function verify() {
  rmSync(report, { force: true });
  mkdirSync('test-results', { recursive: true });
  requireStrict(process.env.NEXT_PUBLIC_API_VALIDATION ?? 'strict');
  const start = candidate();
  stage = 'validator unit tests';
  await run('npm', ['run', 'api:test']);
  await run('node', ['--test', 'verification/api/controls.test.mjs']);
  let evidence;

  try {
    stage = 'disposable Compose startup and readiness';
    console.log('Starting', project);
    await compose(project, ['up', '-d', '--build'], { signal, timeout: 600000 });
    const port = await waitForGateway(project, signal);
    stage = 'generated pair freshness and coverage';
    await run('npm', ['run', 'api:check'], { TEA_SCHEMA_PORT: port });
    stage = 'strict real endpoint checks';
    await run(
      'node_modules/.bin/vitest',
      ['run', '--config', 'verification/api/vitest.config.mjs'],
      {
        TEA_GATE_PROJECT: project,
      },
      330000,
    );
    evidence = JSON.parse(readFileSync(temporary, 'utf8'));
    checkEvidence(evidence.results, evidence.mode);
    checkRetired(evidence.retired);
  } finally {
    rmSync(temporary, { force: true });
    await compose(project, ['down', '--volumes', '--remove-orphans', '--rmi', 'local']).catch(
      () => {
        stage = 'cleanup of ' + project;
        throw Error('Compose cleanup failed');
      },
    );
  }

  signal.throwIfAborted();
  stage = 'candidate consistency, rerun after edits';

  if (!isDeepStrictEqual(start, candidate())) throw Error('Source changed during verification');

  const result = {
    ...start,
    checkedAt: new Date().toISOString(),
    unit: 'passed',
    sessionProbe: process.env.TEA_TEST_FLAGS === 'on',
    ...evidence,
  };
  writeFileSync(report, JSON.stringify(result, null, 2) + '\n');
  console.log('Strict API verification passed', start);
  console.table(result.results);
  console.log('Verified retired route denials', result.retired.length);
}

verify().catch(() => {
  console.error('API verification failed during ' + stage + '. See verification/README.md.');
  process.exitCode = 1;
});
