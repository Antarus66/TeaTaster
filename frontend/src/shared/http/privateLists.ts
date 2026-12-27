type Item = { id: number };

// The transport checks the envelope and IDs. Each endpoint owns the row payload.
function hasRows(value: unknown): value is { results: unknown[]; next?: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'results' in value &&
    Array.isArray(value.results)
  );
}

function hasId(row: unknown): row is Item {
  return (
    typeof row === 'object' &&
    row !== null &&
    'id' in row &&
    typeof row.id === 'number' &&
    Number.isSafeInteger(row.id) &&
    row.id > 0
  );
}

const limit = 100;

export async function readList<T extends Item>(
  request: (path: string) => Promise<unknown>,
  path: string,
  current: () => boolean = () => true,
): Promise<T[]> {
  const rows: T[] = [];
  const ids = new Set<number>();
  const cursors = new Set<string>();
  let url = path;

  for (;;) {
    const page = await request(url);

    if (!current()) throw new Error('Obsolete request');

    if (!hasRows(page) || page.results.length > limit) throw new Error('Invalid list page');

    for (const row of page.results) {
      if (!hasId(row) || ids.has(row.id)) throw new Error('Invalid record ID');

      // The endpoint contract supplies the remaining fields of T.
      rows.push(row as T);
      ids.add(row.id);
    }

    const cursor = page.next;

    if (cursor === null) return rows;

    if (!page.results.length || typeof cursor !== 'string' || !cursor || cursors.has(cursor)) {
      throw new Error('Invalid continuation');
    }

    cursors.add(cursor);
    url = path + (path.includes('?') ? '&' : '?') + 'cursor=' + encodeURIComponent(cursor);
  }
}

type Page = {
  data: { results: Item[]; next: string | null };
  _links: { self: { href: string }; next?: { href: string } };
};

// Keep the observed page with each row until its owner has accepted the
// complete traversal. Never reconstruct a continuation from the cursor.
export async function traverse<T extends Page>(
  read: (from?: T) => Promise<T>,
  current: () => boolean = () => true,
) {
  const entries: { row: T['data']['results'][number]; from: T }[] = [];
  const ids = new Set<number>();
  const cursors = new Set<string>();
  let previous: T | undefined;

  for (;;) {
    const page = await read(previous);

    if (!current()) throw Error('Obsolete request');

    const { results, next } = page.data;

    if (!Array.isArray(results) || results.length > limit) throw Error('Invalid list page');

    for (const row of results) {
      if (!hasId(row) || ids.has(row.id)) throw Error('Invalid record ID');

      entries.push({ row, from: page });
      ids.add(row.id);
    }

    const href = page._links.next?.href;

    if (next === null && href === undefined) return entries;

    if (!results.length || !href || !next || cursors.has(next)) throw Error('Invalid continuation');

    if (new URL(href, 'https://local.invalid').searchParams.get('cursor') !== next) {
      throw Error('Mismatched cursor');
    }

    cursors.add(next);
    previous = page;
  }
}
