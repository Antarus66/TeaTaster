import { useTranslation } from 'react-i18next';
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/router';

import { DialogTitle } from '@/design-system/overlays';
import { Button, Dialog } from '@/design-system';
import { readCurrentWheel } from '@/features/tasting/services/api';
import type { Draft } from '@/features/tasting/models/draft';
import { publishedWheel, validateWheel } from '@/shared/models/wheel';

import { DraftContext } from '@/features/tasting/hooks/useDraft';
import { fresh } from '@/features/tasting/services/drafts';
import { useDraftStorage } from '@/features/tasting/hooks/useDraftStorage';
import { ContinueTastingDialog } from '@/features/tasting/components/ContinueTastingDialog/ContinueTastingDialog';
import { DraftNotice } from '@/features/tasting/components/DraftNotice/DraftNotice';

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
      const wheel = publishedWheel(await readCurrentWheel());
      const leaf = firstLeaf.current;

      if (leaf && !validateWheel(wheel, true).has(leaf)) throw Error();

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
      // Offline Settings still owns the empty state until Home can load.
      if (navigator.onLine) void router.replace('/');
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
  const choosing = !!records && records.length > 1;
  const retryStorage = error === 'ui.draftError' ? retry : undefined;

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
    <DraftContext.Provider
      value={{
        draft,
        ready,
        choosing,
        retryStorage,
        acknowledge,
        clear,
        start: startTasting,
        edit,
        resume,
      }}
    >
      {children}
      <Dialog open={choosing}>
        <DialogTitle>{t('ui.chooseDraft')}</DialogTitle>
        {draftButtons}
      </Dialog>
      <ContinueTastingDialog
        open={confirm}
        onClose={closeDialog}
        onResume={resume}
        onDiscard={begin}
      />
      {error && !(retryStorage && router.pathname === '/settings') && (
        <DraftNotice message={t(error)} retry={retry} reload={reload} />
      )}
    </DraftContext.Provider>
  );
}
