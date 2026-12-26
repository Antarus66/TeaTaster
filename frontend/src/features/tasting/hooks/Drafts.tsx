import { useTranslation } from 'react-i18next';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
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

import { clearOrdinary, fresh, signOutSnapshot } from '@/features/tasting/services/drafts';
import { useDraftStorage } from '@/features/tasting/hooks/useDraftStorage';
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

function Workspace({ children, owner }: { children: ReactNode; owner: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const showSaved = (result: number) => router.replace('/?saved=' + result);
  const {
    records,
    error,
    snapshot,
    persist,
    acknowledge,
    edit,
    clear,
    retry,
    reload,
    reportStartError,
  } = useDraftStorage(owner, showSaved);
  const firstLeaf = useRef<string | undefined>(undefined);
  const requestedTea = useRef<number | undefined>(undefined);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const initializing = useRef(false);
  const hadDraft = useRef(false);

  const closeDialog = () => {
    requestedTea.current = undefined;
    firstLeaf.current = undefined;
    setConfirm(false);
  };

  function resume() {
    closeDialog();
    void router.push('/new-degustation');
  }

  async function begin() {
    if (initializing.current || !owner) return;

    initializing.current = true;
    const started = new Date().toISOString();
    const previous = snapshot();
    setConfirm(false);
    setBusy(true);
    try {
      const wheel = await api<Wheel>('wheels/current/');
      const ids = validateWheel(wheel, true);
      const leaf = firstLeaf.current;

      if (leaf && !ids.has(leaf)) throw Error();

      if (previous !== snapshot()) throw Error();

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
      reportStartError();
    } finally {
      initializing.current = false;
      setBusy(false);
    }
  }

  const enterEmptyWorkspace = useEffectEvent(() => {
    // Removing a draft in this tab or another tab must not start a new one.
    if (hadDraft.current) {
      void router.replace('/');
    } else {
      queueMicrotask(begin);
    }
  });

  useEffect(() => {
    const verifiedEmpty = records?.length === 0 && !error;

    if (router.pathname === '/new-degustation' && verifiedEmpty) enterEmptyWorkspace();

    if (records) hadDraft.current = records.length > 0;
  }, [router.pathname, records, error]);

  const ready = !!records && !busy;
  const draft = records?.length === 1 ? records[0] : undefined;

  const startTasting = (tea?: number, leaf?: string) => {
    if (!ready || initializing.current) return;

    firstLeaf.current = leaf;
    requestedTea.current = tea;

    if (draft) {
      setConfirm(true);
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
      {error && <DraftNotice message={t(error)} retry={retry} reload={reload} />}
    </Context.Provider>
  );
}

export { Context as DraftContext };

export const draftCleanup = { beforeLogout: signOutSnapshot, afterLogout: clearOrdinary };
