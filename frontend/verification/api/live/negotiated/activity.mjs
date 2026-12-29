import { strict as assert } from 'node:assert';
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';

// A private fixture on nine dates spans three pages. Exercise the exact next
// targets and compare both representations without recording private payloads.
const bounds = '?name=Negotiated&zone=UTC&start=2026-03-01&end=2026-03-31&page=1';
const day = '?name=Negotiated&zone=UTC&start=2026-03-01&end=2026-03-01&page=1';

export async function checkMonth(call, read, body) {
  const expected = [];

  for (let i = 0; i < 41; i++) {
    const started_at = '2026-03-0' + ((i % 9) + 1) + 'T05:06:07Z';
    const saved = await read('monthSave' + i, {
      body: { ...body, started_at, draft_id: randomUUID() },
    });
    expected.push(saved.data.id);
  }

  let query = bounds;
  const ids = [];
  let bytes = 0;

  for (let page = 1; page <= 3; page++) {
    const result = await read('month' + page, { query });
    bytes += Buffer.byteLength(JSON.stringify(result));
    assert.equal(result.data.total, 41);
    assert.equal(result.data.results.length, page === 3 ? 1 : 20);

    for (const row of result.data.results) {
      assert.equal(row.tea.name, 'Negotiated');
      assert.match(row.started_at, /^2026-03-0[1-9]T/);
      ids.push(row.id);
    }

    if (page === 3) {
      assert.equal(result._links.next, undefined);
      break;
    }

    const next = new URL(result._links.next.href, 'http://localhost');
    assert.equal(next.pathname, '/api/v2/tastings/');
    assert.equal(next.searchParams.get('page'), String(page + 1));
    query = next.search;
  }

  assert.deepEqual(new Set(ids), new Set(expected));
  writeFileSync(
    'test-results/history-month.json',
    JSON.stringify({ records: ids.length, pages: 3, decodedBytes: bytes }),
  );
  const selected = await read('monthDay', { query: day });
  assert.equal(selected.data.total, 5);
  assert.deepEqual(
    selected.data.results.map((row) => row.id),
    expected.filter((_, i) => i % 9 === 0).reverse(),
  );
  assert.deepEqual(await call('monthPlain', { query: day }), selected.data);
  await read('monthInvalid', { query: '?zone=Unknown%2FZone&start=2026-03-01' });
  await read('monthDenied', { query: bounds, anonymous: true });
}
