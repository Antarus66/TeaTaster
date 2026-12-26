import { useCallback, useEffect, useRef, useState } from 'react';

import type { Draft } from '@/features/tasting/models/draft';

import {
  claim,
  clearOrdinary,
  key,
  locked,
  replace,
  Stale,
} from '@/features/tasting/services/drafts';

// A change to the wheel must reach storage before the UI displays it.
function canPublishImmediately(previous: Draft, next: Draft) {
  return (
    previous.picks === next.picks &&
    previous.tracking === next.tracking &&
    previous.intensities === next.intensities
  );
}

export function useDraftStorage(owner: string, onSaved: (result: number) => Promise<boolean>) {
  const [records, setRecords] = useState<Draft[]>();
  // Matching array references mean that every local edit has reached storage.
  const memory = useRef<Draft[]>([]);
  const disk = useRef<Draft[]>([]);
  const queue = useRef(Promise.resolve(true));
  const [error, setError] = useState('');

  function display(list: Draft[]) {
    memory.current = list;
    setRecords(list);
  }

  const load = useCallback(
    async (transfer = true) => {
      if (!owner) return;

      try {
        const expected = memory.current;
        const list = await locked((store) =>
          transfer ? claim(store, owner) : store.slots[owner] || [],
        );

        if (memory.current !== expected) return;

        disk.current = list;
        display(list);
        setError('');
      } catch {
        setError('ui.draftError');
      }
    },
    [owner],
  );

  useEffect(() => {
    queueMicrotask(load);

    function changed(e: StorageEvent) {
      if (e.key === key && memory.current === disk.current) void load(false);
    }

    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, [load]);

  function persist(list: Draft[], optimistic = false) {
    // Keep rapid edits ordered. Publish wheel changes only after the write,
    // but keep controlled form inputs responsive while a lock is pending.
    memory.current = list;

    if (optimistic) setRecords(list);

    const pending = queue.current.then(async () => {
      try {
        await replace(owner, disk.current, list);
        disk.current = list;

        if (memory.current === list) setRecords(list);

        setError('');
        return true;
      } catch (e) {
        if (memory.current === list) setRecords(list);

        setError(e instanceof Stale ? 'ui.stale' : 'ui.storageError');
        return false;
      }
    });
    queue.current = pending;

    return pending;
  }

  async function acknowledge(id: string, revision: number, result: number) {
    const current = memory.current;

    if (current[0]?.id !== id || current[0].revision !== revision) throw new Stale();

    await replace(owner, current, []);
    disk.current = memory.current = [];
    setRecords(undefined);
    await onSaved(result);
    await load();
  }

  function edit(change: (draft: Draft) => Draft) {
    const [current] = memory.current;

    if (!current || memory.current.length !== 1) return Promise.resolve(false);

    const next = change(current);

    if (next === current) return Promise.resolve(true);

    return persist(
      [{ ...next, revision: current.revision + 1 }],
      canPublishImmediately(current, next),
    );
  }

  function retry() {
    if (memory.current !== disk.current) {
      void persist(memory.current);
    } else {
      void load();
    }
  }

  async function clear(expected: Draft) {
    await queue.current;

    if (expected.pending || memory.current[0] !== expected || memory.current !== disk.current) {
      throw new Stale();
    }

    await clearOrdinary(owner, [expected]);
    disk.current = [];
    display(disk.current);
  }

  return {
    records,
    error,
    snapshot: () => memory.current,
    persist,
    acknowledge,
    edit,
    clear,
    retry,
    reload: () => void load(),
    reportStartError: () => setError('ui.startError'),
  };
}
