import { useTranslation } from 'react-i18next';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/router';

import { DialogTitle } from '@/design-system/overlays';
import { Button, Dialog } from '@/design-system';
import { api } from '@/shared/http';
import type { Draft } from '@/domain/tasting';
import { validateWheel, type Wheel } from '@/domain/wheel';

import {
  claim,
  clearOrdinary,
  fresh,
  key,
  locked,
  replace,
  signOutSnapshot,
  Stale,
} from '@/features/tasting/services/drafts';

import { DraftNotice } from '@/features/tasting/components/DraftNotice/DraftNotice';

type State = {
  ready: boolean;
  draft?: Draft;
  clear?: (draft: Draft) => Promise<void>;
  start: (tea?: number, leaf?: string) => void;
  edit: (change: (d: Draft) => Draft) => Promise<boolean>;
  acknowledge: (id: string, revision: number, result: number) => Promise<void>;
  resume: () => void;
};

const Context = createContext<State>({
  acknowledge: async () => {},
  ready: false,
  start: () => {},
  edit: async () => false,
  resume: () => {},
});

export const useDraft = () => useContext(Context);

export function Drafts({ children, owner }: { children: ReactNode; owner: string }) {
  return (
    <Workspace key={owner} owner={owner}>
      {children}
    </Workspace>
  );
}

// A change to the wheel must reach storage before the UI displays it.
function canPublishImmediately(previous: Draft, next: Draft) {
  return (
    previous.picks === next.picks &&
    previous.tracking === next.tracking &&
    previous.intensities === next.intensities
  );
}

function Workspace({ children, owner }: { children: ReactNode; owner: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [records, set] = useState<Draft[]>();
  const memory = useRef<Draft[]>([]);
  const disk = useRef<Draft[]>([]);
  const queue = useRef(Promise.resolve(true));
  const [error, warn] = useState('');
  const firstLeaf = useRef<string | undefined>(undefined);
  const requestedTea = useRef<number | undefined>(undefined);
  const [confirm, ask] = useState(false);
  const [busy, working] = useState(false);
  const initializing = useRef(false);
  const hadDraft = useRef(false);

  function display(list: Draft[]) {
    memory.current = list;
    set(list);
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
        warn('');
      } catch {
        warn('ui.draftError');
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

    if (optimistic) set(list);

    const pending = queue.current.then(async () => {
      try {
        await replace(owner, disk.current, list);
        disk.current = list;

        if (memory.current === list) set(list);

        warn('');
        return true;
      } catch (e) {
        if (memory.current === list) set(list);

        warn(e instanceof Stale ? 'ui.stale' : 'ui.storageError');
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
    set(undefined);
    await router.replace('/?saved=' + result);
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

  function resume() {
    requestedTea.current = undefined;
    firstLeaf.current = undefined;
    ask(false);
    void router.push('/new-degustation');
  }

  async function begin() {
    if (initializing.current || !owner) return;

    initializing.current = true;
    const started = new Date().toISOString();
    const previous = memory.current;
    ask(false);
    working(true);
    try {
      const wheel = await api<Wheel>('wheels/current/');
      const ids = validateWheel(wheel, true);
      const leaf = firstLeaf.current;

      if (leaf && !ids.has(leaf)) throw Error();

      if (previous !== memory.current) throw Error();

      const draft = {
        ...fresh(owner, wheel, started),
        tea: requestedTea.current,
      };

      if (leaf) draft.picks[leaf] = [];

      requestedTea.current = undefined;
      firstLeaf.current = undefined;
      const saved = await persist([draft]);

      if (saved && router.pathname !== '/new-degustation') resume();
    } catch {
      warn('ui.startError');
    } finally {
      initializing.current = false;
      working(false);
    }
  }

  useEffect(() => {
    const verifiedEmpty = records?.length === 0 && !error;

    if (router.pathname === '/new-degustation' && verifiedEmpty) {
      // A removal in this tab or another tab must not silently start a new draft.
      if (hadDraft.current) {
        void router.replace('/');
      } else {
        queueMicrotask(begin);
      }
    }

    if (records) hadDraft.current = records.length > 0;
    // Only initialize when this route receives an empty, verified slot.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.pathname, records, error]);

  const ready = !!records && !busy;
  const draft = records?.length === 1 ? records[0] : undefined;

  const startTasting = (tea?: number, leaf?: string) => {
    if (!ready || initializing.current) return;

    firstLeaf.current = leaf;
    requestedTea.current = tea;

    if (draft) {
      ask(true);
    } else {
      void begin();
    }
  };

  const draftButtons = records?.map((record, i) => {
    const selectDraft = () => persist([record]);

    return (
      <Button key={record.id} onClick={selectDraft}>
        {i === 0 ? t('ui.keepAccount') : t('ui.keepGuest')} · {record.started} ·{' '}
        {t('ui.picks', { total: Object.keys(record.picks).length })}
      </Button>
    );
  });

  const closeDialog = () => {
    requestedTea.current = undefined;
    firstLeaf.current = undefined;
    ask(false);
  };

  const retryLoad = () => void load();

  return (
    <Context.Provider
      value={{
        draft,
        ready,
        acknowledge,
        clear,
        start: startTasting,
        edit,
        resume,
      }}
    >
      {children}
      <Dialog open={!!records && records.length > 1}>
        <DialogTitle>{t('ui.chooseDraft')}</DialogTitle>
        {draftButtons}
      </Dialog>
      <Dialog open={confirm} onClose={closeDialog}>
        <DialogTitle>{t('ui.continue')}</DialogTitle>
        <Button onClick={resume}>{t('ui.resume')}</Button>
        <Button onClick={begin}>{t('ui.discard')}</Button>
      </Dialog>
      {error && <DraftNotice message={t(error)} retry={retry} reload={retryLoad} />}
    </Context.Provider>
  );
}

export { Context as DraftContext };

export const draftCleanup = { beforeLogout: signOutSnapshot, afterLogout: clearOrdinary };
