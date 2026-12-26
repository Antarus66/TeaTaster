import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ArchiveButton,
  ArchiveDrawer,
  Button,
  Dialog,
  RestoreButton,
  TeaRow,
  Text,
} from '@/design-system';
import { DialogActions, DialogTitle } from '@/design-system/overlays';
import type { Summary } from '@/shared/types/tasting';
import { api, readList, sendRequest } from '@/shared/http';
import { tastingDate } from '@/shared/i18n/format';

import { purgeConfirmed } from '@/features/history/services/purgeConfirmed';

export default function TastingBin({
  owner,
  initiallyOpen = false,
  onRestore,
  onClose,
}: {
  owner?: string;
  initiallyOpen?: boolean;
  onRestore: () => void;
  onClose?: () => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(initiallyOpen);

  const openBin = () => setOpen(true);

  const closeBin = () => {
    setOpen(false);
    onClose?.();
  };

  return (
    <>
      <ArchiveButton open={open} label={t('ui.viewTrash')} onOpen={openBin} />
      <ArchiveDrawer
        open={open}
        title={t('ui.deletedTastings')}
        closeLabel={t('ui.close')}
        onClose={closeBin}
      >
        {open && <DeletedTastings key={owner} onRestore={onRestore} />}
      </ArchiveDrawer>
    </>
  );
}

function useBinItems() {
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const [items, setItems] = useState<Summary[]>();
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    readList<Summary>(api, 'trash/', () => active)
      .then((rows) => {
        if (active) setItems(rows);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, [revision]);

  const isMounted = () => mounted.current;

  function reload() {
    setItems(undefined);
    setRevision((n) => n + 1);
  }

  function remove(ids: number[]) {
    setItems((rows) => rows?.filter((row) => !ids.includes(row.id)));
  }

  return { items, error, setError, remove, reload, isMounted };
}

function DeletedTastings({ onRestore }: { onRestore: () => void }) {
  const { t, i18n } = useTranslation();
  const { items, error, setError, remove, reload, isMounted } = useBinItems();
  const [ids, setConfirmedIds] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  async function update(restore?: number) {
    setBusy(true);
    setError(false);
    try {
      if (restore !== undefined) {
        await sendRequest('tastings/' + restore + '/restore/', {});
        onRestore();
      } else {
        await purgeConfirmed(sendRequest, ids, isMounted);
      }

      remove(restore === undefined ? ids : [restore]);
    } catch {
      setError(true);

      if (restore === undefined) reload();
    } finally {
      setConfirmedIds([]);
      setBusy(false);
    }
  }

  const reloadBin = () => {
    setError(false);
    reload();
  };

  const confirmPurge = () => {
    if (items) setConfirmedIds(items.map((item) => item.id));
  };

  const rows = items?.map((item) => {
    const date = tastingDate(item.started_at, i18n.language, true);
    const restoreItem = () => update(item.id);

    return (
      <TeaRow key={item.id} name={item.tea.name} details={date}>
        <RestoreButton
          label={t('ui.restore') + ' ' + item.tea.name + ' · ' + date}
          disabled={busy}
          onRestore={restoreItem}
        />
      </TeaRow>
    );
  });

  const closeConfirmation = () => {
    if (!busy) setConfirmedIds([]);
  };

  const cancelPurge = () => setConfirmedIds([]);

  const purgeItems = () => update();

  return (
    <>
      {error && (
        <div role="alert">
          {t('ui.fetchError')} <Button onClick={reloadBin}>{t('ui.retry')}</Button>
        </div>
      )}
      {!items ? (
        !error && <Text>{t('ui.loading')}</Text>
      ) : items.length ? (
        <Button disabled={busy} onClick={confirmPurge}>
          {t('ui.emptyTrash')}
        </Button>
      ) : (
        <Text>{t('ui.empty')}</Text>
      )}
      {rows}
      <Dialog open={!!ids.length} onClose={closeConfirmation}>
        <DialogTitle>{t('ui.deletePrompt', { total: ids.length })}</DialogTitle>
        <DialogActions>
          <Button disabled={busy} onClick={cancelPurge}>
            {t('ui.cancel')}
          </Button>
          <Button disabled={busy} onClick={purgeItems}>
            {t('ui.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
