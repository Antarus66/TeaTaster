// Confirmed deletion batches have an independent server limit.
const limit = 100;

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
