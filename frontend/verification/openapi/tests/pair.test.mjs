import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, renameSync, rmSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { generate } from '#verification/openapi/compile.mjs';
import { assertPair, check, files, publish } from '#verification/openapi/pair.mjs';
import { fixture, json, path } from '#verification/openapi/tests/fixture.mjs';

test('read-only comparison detects edits, missing or mixed files. Publication rolls back failures', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'tea-api-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = fixture();
  const pair = await generate(source);
  const schema = join(root, files.types);
  const runtime = join(root, files.validators);
  assert.throws(() => assertPair(root), /Missing/);
  publish(pair, root);
  check(pair, root);
  const mtime = statSync(schema).mtimeMs;
  publish(pair, root);
  assert.equal(statSync(schema).mtimeMs, mtime);

  for (const file of [schema, runtime]) {
    writeFileSync(file, 'edited');
    assert.throws(() => check(pair, root), /Stale/);
    assert.equal(readFileSync(file, 'utf8'), 'edited');
    rmSync(file);
    assert.throws(() => check(pair, root), /missing/);
    publish(pair, root);
  }

  source.paths[path].get.responses[200].content[json].schema = { type: 'integer' };
  const updated = await generate(source);
  assert.throws(() => check(updated, root), /Stale/);
  check(pair, root);

  assert.throws(
    () =>
      publish(updated, root, (from, to) => {
        if (to === runtime) throw Error('Simulate interrupted replacement');

        assert.throws(() => publish(updated, root), /locked/);
        renameSync(from, to);
      }),
    /restored/,
  );
  check(pair, root);

  source.paths[path].get.responses[200].content[json].schema = { type: 'unsupported' };
  await assert.rejects(async () => publish(await generate(source), root));
  check(pair, root);

  writeFileSync(schema, updated.types);
  assert.throws(() => assertPair(root), /inconsistent/);
  publish(updated, root);
  check(updated, root);
});
