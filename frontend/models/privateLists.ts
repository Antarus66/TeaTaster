type Item = { id: number };
type Page<T> = { results: T[]; next: string | null };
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
    const page = (await request(url)) as Page<T>;
    if (!current()) throw new Error('Obsolete request');
    if (!Array.isArray(page?.results) || page.results.length > limit)
      throw new Error('Invalid list page');
    for (const row of page.results) {
      if (!Number.isSafeInteger(row?.id) || row.id <= 0 || ids.has(row.id))
        throw new Error('Invalid record ID');
      rows.push(row);
      ids.add(row.id);
    }
    const cursor = page.next;
    if (cursor === null) return rows;
    if (!page.results.length || typeof cursor !== 'string' || !cursor || cursors.has(cursor))
      throw new Error('Invalid continuation');
    cursors.add(cursor);
    url = path + (path.includes('?') ? '&' : '?') + 'cursor=' + encodeURIComponent(cursor);
  }
}

export async function purgeConfirmed(
  request: (path: string, data: { ids: number[] }) => Promise<unknown>,
  confirmed: readonly number[],
  current: () => boolean,
) {
  const snapshot = [...confirmed];
  for (let i = 0; i < snapshot.length; i += limit) {
    if (!current()) return;
    await request('trash/empty/', { ids: snapshot.slice(i, i + limit) });
  }
}
