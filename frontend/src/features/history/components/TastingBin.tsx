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
import type { Summary } from '@/domain/tasting';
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

  return (
    <>
      <ArchiveButton open={open} label={t('ui.viewTrash')} onOpen={() => setOpen(true)} />
      <ArchiveDrawer
        open={open}
        title={t('ui.deletedTastings')}
        closeLabel={t('ui.close')}
        onClose={() => {
          setOpen(false);
          onClose?.();
        }}
      >
        {open && <DeletedTastings key={owner} onRestore={onRestore} />}
      </ArchiveDrawer>
    </>
  );
}

function DeletedTastings({ onRestore }: { onRestore: () => void }) {
  const { t, i18n } = useTranslation();
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const [items, set] = useState<Summary[]>();
  const [ids, confirm] = useState<number[]>([]);
  const [error, warn] = useState(false);
  const [busy, wait] = useState(false);
  const [revision, reload] = useState(0);

  useEffect(() => {
    let active = true;
    readList<Summary>(api, 'trash/', () => active)
      .then((rows) => {
        if (active) set(rows);
      })
      .catch(() => {
        if (active) warn(true);
      });

    return () => {
      active = false;
    };
  }, [revision]);

  async function update(restore?: number) {
    wait(true);
    warn(false);
    try {
      if (restore !== undefined) {
        await sendRequest('tastings/' + restore + '/restore/', {});
        onRestore();
      } else {
        await purgeConfirmed(sendRequest, ids, () => mounted.current);
      }

      set((rows) =>
        rows?.filter((row) => (restore !== undefined ? row.id !== restore : !ids.includes(row.id))),
      );
    } catch {
      warn(true);

      if (restore === undefined) {
        set(undefined);
        reload((n) => n + 1);
      }
    } finally {
      confirm([]);
      wait(false);
    }
  }

  return (
    <>
      {error && (
        <div role="alert">
          {t('ui.fetchError')}{' '}
          <Button
            onClick={() => {
              set(undefined);
              warn(false);
              reload((n) => n + 1);
            }}
          >
            {t('ui.retry')}
          </Button>
        </div>
      )}
      {!items ? (
        !error && <Text>{t('ui.loading')}</Text>
      ) : items.length ? (
        <Button disabled={busy} onClick={() => confirm(items.map((i) => i.id))}>
          {t('ui.emptyTrash')}
        </Button>
      ) : (
        <Text>{t('ui.empty')}</Text>
      )}
      {items?.map((i) => (
        <TeaRow
          key={i.id}
          name={i.tea.name}
          details={tastingDate(i.started_at, i18n.language, true)}
        >
          <RestoreButton
            label={
              t('ui.restore') +
              ' ' +
              i.tea.name +
              ' · ' +
              tastingDate(i.started_at, i18n.language, true)
            }
            disabled={busy}
            onRestore={() => update(i.id)}
          />
        </TeaRow>
      ))}
      <Dialog
        open={!!ids.length}
        onClose={() => {
          if (!busy) confirm([]);
        }}
      >
        <DialogTitle>{t('ui.deletePrompt', { total: ids.length })}</DialogTitle>
        <DialogActions>
          <Button disabled={busy} onClick={() => confirm([])}>
            {t('ui.cancel')}
          </Button>
          <Button disabled={busy} onClick={() => update()}>
            {t('ui.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
