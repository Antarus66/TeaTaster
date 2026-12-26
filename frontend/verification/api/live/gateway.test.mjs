import { writeFileSync } from 'node:fs';

import { test, vi } from 'vitest';

import { api, Failure, sendRequest } from '@/shared/http';
import { operations } from '@/shared/http/validation/validators.mjs';
import { mode as effectiveMode } from '@/shared/http/validation/policy';
import { observeContracts } from '@/shared/http/validation/dispatch';
import {
  checkEvidence,
  checkInventory,
  plan,
  requireCase,
  requireStrict,
  requireExecution,
} from '#verification/api/coverage.mjs';
import { createSession } from '#verification/api/live/session.mjs';
import { exercise } from '#verification/api/live/scenarios.mjs';
import { compose, originFor } from '#verification/api/stack.mjs';

async function request(path, expected, body, revision) {
  try {
    if (expected.status === 204) return await sendRequest(path, body, expected.method);

    return await api(path, body, expected.method, revision);
  } catch (error) {
    if (error instanceof Failure && expected.status >= 400 && error.status === expected.status) {
      return error.message;
    }

    throw error;
  }
}

// Spy on each entry, even when two rows reuse an identical compiled function.
// Record the selected key and boolean result independently from the dispatcher.
function watchValidators() {
  const validators = operations
    .filter((row) => row.validate)
    .map((row) => ({
      row,
      spy: vi.spyOn(row, 'validate'),
    }));
  return () =>
    validators.flatMap(({ row, spy }) => {
      const checks = spy.mock.results.map((result) => ({
        method: row.method,
        path: row.path,
        status: Number(row.status),
        media: row.media,
        passed: result.type === 'return' && result.value === true,
      }));
      spy.mockClear();
      return checks;
    });
}

function collector(session, events, results, executions) {
  return async (name, { id, token, body, query = '', revision, anonymous } = {}) => {
    const expected = plan.find((item) => item.name === name);
    const path =
      expected.path.replace('{id}', id).replace('{token}', encodeURIComponent(token)) + query;
    let requests = 0;
    vi.stubGlobal('fetch', async (url, options) => {
      requests++;
      const response = await session.send(url, options, anonymous);
      const media =
        response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? null;

      if (
        url !== path ||
        options.method !== expected.method ||
        response.status !== expected.status ||
        media !== expected.media
      ) {
        throw Error('Unexpected HTTP operation or response');
      }

      return response;
    });
    const data = await request(path.slice('/api/v1/'.length), expected, body, revision);

    if (requests !== 1 || events.length !== 1) {
      throw Error('Expected one request and one validator observation');
    }

    const event = events.shift();
    requireCase(expected, event);
    requireExecution(expected, executions());
    results.push({
      name,
      method: event.method,
      path: event.path,
      status: event.status,
      media: event.media,
      outcome: event.outcome,
    });
    return data;
  };
}

test('disposable Django gateway satisfies the published contract and product behaviors', async () => {
  const project = process.env.TEA_GATE_PROJECT;
  const mode = process.env.NEXT_PUBLIC_API_VALIDATION;
  requireStrict(mode);
  requireStrict(effectiveMode);
  const session = createSession(await originFor(project));
  const schema = await session.send('/api/v1/schema/?format=json', {
    headers: { Accept: 'application/vnd.oai.openapi+json' },
  });
  checkInventory(await schema.json());
  const events = [];
  const results = [];
  const stop = observeContracts((event) => events.push(event));
  vi.stubGlobal('document', session.document);
  let current = 'setup';
  const send = collector(session, events, results, watchValidators());
  const call = (name, options) => {
    current = name;
    return send(name, options);
  };

  try {
    await exercise(call, session.login, () =>
      compose(project, ['stop', '-t', '5', 'db'], { timeout: 20000 }),
    );

    if (events.length) throw Error('Unexpected validation observations');

    checkEvidence(results, mode);
    writeFileSync('test-results/' + project + '.json', JSON.stringify({ results, mode }), {
      flag: 'wx',
    });
  } catch {
    // Suppress failures containing concrete URLs, cookies, tokens, or response values.
    throw Error('Check real response, domain assertions and validation for ' + current);
  } finally {
    stop();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
