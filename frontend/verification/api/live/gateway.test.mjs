import { membershipAdmin } from '#verification/api/live/membership/administration.mjs';
import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';

import { test, vi } from 'vitest';

import { api, Failure, sendRequest } from '@/shared/http';
import { operations } from '@/shared/http/validation/validators.mjs';
import { mode as effectiveMode } from '@/shared/http/validation/policy';
import { observeContracts } from '@/shared/http/validation/dispatch';
import {
  operationPath,
  checkEvidence,
  checkInventory,
  plan,
  requireCase,
  requireStrict,
  requireExecution,
} from '#verification/api/coverage.mjs';
import { checkResponse, inspectProtocol } from '#verification/api/live/protocol.mjs';
import { createSession } from '#verification/api/live/session.mjs';
import { databaseSnapshot, inspectRetired, checkRetired } from '#verification/api/live/retired.mjs';
import { exercise } from '#verification/api/live/scenarios.mjs';
import { exerciseInvitations } from '#verification/api/live/membership/invitations.mjs';
import { checkProblem } from '#verification/api/live/versioned/problems.mjs';
import { vendor } from '#verification/api/live/negotiated/cases.mjs';
import { exercisePassword } from '#verification/api/live/password/flow.mjs';
import { compose, originFor } from '#verification/api/stack.mjs';

async function request(path, expected, { body, service }, options) {
  try {
    if (service) return await service();

    if (expected.status === 204) return await sendRequest(path, body, expected.method, options);

    return await api(path, body, expected.method, options);
  } catch (error) {
    if (error instanceof Failure && expected.status >= 400 && error.status === expected.status) {
      if (expected.media === 'application/problem+json') {
        assert.equal(error.problem?.status, expected.status);
        assert.equal(error.problem?.detail, error.message);
      }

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
  return async (name, input = {}) => {
    const { id, key, grant_id, token, body, query = '', ifMatch, anonymous, service } = input;
    const expected = plan.find((item) => item.name === name);
    const path =
      expected.path
        .replace('{id}', id)
        .replace('{key}', key)
        .replace('{grant_id}', grant_id)
        .replace('{invitation_id}', id)
        .replace('{token}', encodeURIComponent(token)) + query;

    if (expected.outcome === 'protocol') {
      await inspectProtocol(session, expected, path, input);
      results.push(expected);
      return;
    }

    let requests = 0;
    let received;
    const observed = [];
    vi.stubGlobal('fetch', async (url, options) => {
      requests++;
      assert.equal(url, path);
      assert.equal(options.method, expected.method);
      assert.equal(options.body, JSON.stringify(body));
      const headers = new Headers(options.headers);
      assert.equal(headers.get('if-match'), ifMatch ?? null);
      assert.equal(headers.has('x-share-revision'), false);
      const outgoing = { ...options, headers: { ...options.headers } };

      if (input.form) {
        outgoing.headers['Content-Type'] = 'application/x-www-form-urlencoded';
        outgoing.body = 'include_notes=false';
      }

      if (input.accept) outgoing.headers.Accept = input.accept;

      if (input.fixture) outgoing.headers['X-Tea-Password-Fixture'] = input.fixture;

      if (expected.name.startsWith('vendor-')) {
        assert.equal(new Headers(outgoing.headers).get('accept'), vendor);
      }

      if (input.omitCsrf) delete outgoing.headers['X-CSRFToken'];

      if (input.legacy) outgoing.headers['X-Share-Revision'] = randomUUID();

      if (expected.path.startsWith('/api/v2/')) outgoing.headers['Accept-Encoding'] = 'gzip';

      const response = await session.send(url, outgoing, anonymous);

      checkResponse(expected, response);
      const content = await response.clone().text();
      received = { status: response.status, headers: response.headers };

      if (response.status === 204) {
        assert.equal(content, '');
      } else {
        const data = JSON.parse(content);
        received.data = data;

        if (path === '/api/v2/session/' && response.status === 200) {
          const current = expected.media === vendor ? data.data : data;
          assert.deepEqual(current.feature_flags, {
            auth_github: true,
            auth_google: true,
            auth_facebook: true,
            tea_taster_probe: process.env.TEA_TEST_FLAGS === 'on',
            tasting_styles: process.env.TEA_TEST_FLAGS === 'on',
            premium_wheels: process.env.TEA_TEST_FLAGS === 'on',
          });
        }

        if (response.status === 201) {
          const created = expected.media === vendor ? data.data : data;
          const target = expected.path.endsWith('/plans/') ? created.key : created.id;
          assert.equal(response.headers.get('location'), expected.path + target + '/');
        }

        if (expected.media === 'application/problem+json') {
          checkProblem(expected, data);
        }
      }

      return response;
    });
    const { version, relative } = operationPath(path);
    const data = await request(relative, expected, input, {
      version,
      ifMatch,
      mailKey: input.mailKey,
      onResponse: (meta) => observed.push(meta),
    });

    if (requests !== 1 || events.length !== 1) {
      throw Error('Expected one request and one validator observation');
    }

    if (!service) {
      assert.equal(observed.length, 1);
      assert.equal(observed[0].status, received.status);
      assert.deepEqual([...observed[0].headers], [...received.headers]);
    }

    if (input.ignored) {
      assert.ok(service && data === undefined);
    } else if (input.unwrap) {
      assert.ok(service && expected.media === vendor);
      assert.deepEqual(data, received.data.data);
    } else if (expected.status < 400) {
      assert.deepEqual(data, received.data);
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

    const result = input.ignored ? received.data : data;

    if (input.capture) {
      return {
        data: result,
        etag: received.headers.get('etag'),
        ...(input.link && { link: received.headers.get('link') }),
      };
    }

    return result;
  };
}

test('disposable Django gateway satisfies the published contract and product behaviors', async () => {
  const project = process.env.TEA_GATE_PROJECT;
  const mode = process.env.NEXT_PUBLIC_API_VALIDATION;
  requireStrict(mode);
  requireStrict(effectiveMode);
  const fetchLocal = globalThis.fetch;
  const origin = await originFor(project);
  const session = createSession(origin, fetchLocal);
  const schema = await session.send('/api/v1/schema/?format=json', {
    headers: { Accept: 'application/vnd.oai.openapi+json' },
  });
  checkInventory(await schema.json());
  const events = [];
  const results = [];
  const stop = observeContracts((event) => events.push(event));
  vi.stubGlobal('document', session.document);
  let current = 'setup';
  const executions = watchValidators();
  const send = collector(session, events, results, executions);
  const call = (name, options) => {
    current = name;
    return send(name, options);
  };

  try {
    let retired;
    current = 'membership invitation scenarios';
    await exerciseInvitations(project, origin, fetchLocal, (selected, name, input) => {
      current = name;
      vi.stubGlobal('document', selected.document);
      return collector(selected, events, results, executions)(name, input);
    });
    vi.stubGlobal('document', session.document);
    await exercise(call, session.login, {
      project,
      retire: async (ids) => {
        current = 'retired routes';
        retired = await inspectRetired(session, ids, () => databaseSnapshot(project));
      },
      membershipAdmin: (id, name) => membershipAdmin(call, id, name),
      changeAccess: (action, id) =>
        compose(project, [
          'exec',
          '-T',
          '-e',
          'TEST_IDENTITY=' + id,
          '-e',
          'TEST_ACCESS=' + action,
          'api',
          'python',
          'manage.py',
          ...(action === 'admin' || action === 'member'
            ? [
                'shell',
                '-c',
                'import os; from tea.models import Identity; user = Identity.objects.get(pk=os.environ["TEST_IDENTITY"]).user; user.is_staff = user.is_superuser = os.environ["TEST_ACCESS"] == "admin"; user.save()',
              ]
            : ['tasting_styles', action, id]),
        ]),
      catalog: (key, enabled) =>
        compose(project, [
          'exec',
          '-T',
          '-e',
          'TEST_WHEEL=' + key,
          'api',
          'python',
          'manage.py',
          'shell',
          '-c',
          [
            'import os',
            'from tea.models import Wheel',
            'from tea.features.wheels.services import choose_default, set_availability',
            'wheel = Wheel.objects.get(key=os.environ["TEST_WHEEL"])',
            'cloud = Wheel.objects.get(key="cloudy-mountains")',
            'choose_default(wheel.pk)',
            'set_availability(cloud.pk, ' + (enabled ? 'True' : 'False') + ')',
          ].join('; '),
        ]),
      seedNotice: (id) =>
        compose(project, [
          'exec',
          '-T',
          '-e',
          'TEST_IDENTITY=' + id,
          'api',
          'python',
          'manage.py',
          'shell',
          '-c',
          [
            'from tea.features.accounts.terms.snapshots import notice',
            'from tea.models import Identity, TermsReceipt',
            'import os',
            'owner = Identity.objects.get(pk=os.environ["TEST_IDENTITY"]).user',
            'previous = notice("terms", "en", "1.0.0")',
            'TermsReceipt.objects.filter(user=owner).delete()',
            'TermsReceipt.objects.create(user=owner, version=previous.version, digest=previous.digest, locale=previous.locale)',
          ].join('; '),
        ]),
      seedTeas: () =>
        compose(project, [
          'exec',
          '-T',
          'api',
          'python',
          'manage.py',
          'shell',
          '-c',
          'from tea.models import Identity, Tea, TeaType; owner=Identity.objects.get().user; kind=TeaType.objects.first(); Tea.objects.bulk_create([Tea(owner=owner,type=kind,name=f"Fixture {n:03d}") for n in range(100)])',
        ]),
      removeFixtures: (id) =>
        compose(project, [
          'exec',
          '-T',
          '-e',
          'TEST_IDENTITY=' + id,
          'api',
          'python',
          'manage.py',
          'shell',
          '-c',
          'import os; from tea.models import Identity, Head; Identity.objects.get(pk=os.environ["TEST_IDENTITY"]).delete(); Head.objects.get().delete()',
        ]),
      password: async () => {
        await exercisePassword(
          () => createSession(origin, fetchLocal),
          (selected, name, input) => {
            current = name;
            vi.stubGlobal('document', selected.document);
            return collector(
              selected,
              events,
              results,
              executions,
            )(name, {
              fixture: 'enabled',
              ...input,
            });
          },
          () => compose(project, ['logs', '--no-log-prefix', '--no-color', 'api']),
        );
        vi.stubGlobal('document', session.document);
      },
      stopDatabase: () => compose(project, ['stop', '-t', '5', 'db'], { timeout: 20000 }),
    });

    current = 'validation observations';

    if (events.length) throw Error('Unexpected validation observations');

    const observed = new Map();

    for (const result of results) observed.set(result.name, (observed.get(result.name) ?? 0) + 1);

    const required = new Set(plan.map(({ name }) => name));
    const missing = [...required].filter((name) => !observed.has(name));
    const duplicate = [...required].filter((name) => observed.get(name) > 1);
    const unexpected = [...observed.keys()].filter((name) => !required.has(name));
    current = `coverage evidence (missing: ${missing.join(', ') || 'none'}; duplicate: ${duplicate.join(', ') || 'none'}; unexpected count: ${unexpected.length})`;
    checkEvidence(results, mode);
    current = 'retired route evidence';
    checkRetired(retired);
    writeFileSync('test-results/' + project + '.json', JSON.stringify({ results, mode, retired }), {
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
