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
  // Before the first successful read there are no edits to flush on Retry.
  const [initial] = useState<Draft[]>([]);
  const memory = useRef(initial);
  const disk = useRef(initial);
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

  function persist(list: Draft[], optimistic = false, stillCurrent?: () => boolean) {
    // Keep rapid edits ordered. Publish wheel changes only after the write,
    // but keep controlled form inputs responsive while a lock is pending.
    const source = memory.current;
    const eligible = stillCurrent && (() => source === memory.current && stillCurrent());

    // Keep a requested edition out of both the UI and subsequent edits until
    // it has won the lock. A form edit or save while waiting cancels the switch.
    if (!eligible) memory.current = list;

    if (optimistic && !eligible) setRecords(list);

    const pending = queue.current.then(async () => {
      try {
        const saved = await replace(owner, disk.current, list, eligible);

        if (!saved) return false;

        disk.current = list;

        if (eligible && memory.current === source) memory.current = list;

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

  function edit(change: (draft: Draft) => Draft, stillCurrent?: () => boolean) {
    const [current] = memory.current;

    if (!current || memory.current.length !== 1) return Promise.resolve(false);

    const next = change(current);

    if (next === current) return Promise.resolve(!stillCurrent);

    return persist(
      [{ ...next, revision: current.revision + 1 }],
      canPublishImmediately(current, next),
      stillCurrent,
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
