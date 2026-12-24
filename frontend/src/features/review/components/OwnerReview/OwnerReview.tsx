import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, IconButton, Alert, ActionRow, Dialog } from '@/design-system';
import { DialogContent, DialogTitle } from '@/design-system/overlays';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { type Metadata, parameters } from '@/domain/tasting';
import { Result } from '@/design-system/organisms/Result/Result';
import { type Display } from '@/domain/tasting';

import styles from '@/design-system/styles/review.module.css';

export type PrivacyControl = React.ComponentType<{ id: number; tea: string }>;
type OwnerProps = {
  Privacy: PrivacyControl;
  result: Display & { id: number; tea: { archived_at?: string | null } };
  ready: boolean;
  again: () => void;
  trash: () => Promise<void>;
  update: (body: ReturnType<typeof parameters>) => Promise<void>;
};
export default function OwnerReview({ Privacy, result, ready, again, trash, update }: OwnerProps) {
  const { t } = useTranslation();
  const [editing, edit] = useState(false);
  const [error, warn] = useState('');
  const [moving, move] = useState(false);
  async function remove() {
    move(true);
    try {
      await trash();
    } catch (e) {
      warn(e instanceof Error ? e.message : t('ui.fetchError'));
      move(false);
    }
  }
  function close() {
    edit(false);
    requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        document.querySelector<HTMLElement>('.workspace .switch')?.focus();
    });
  }
  return (
    <>
      <Result
        result={result}
        primary={
          !result.tea.archived_at && (
            <Button variant="primary" className={styles.again} disabled={!ready} onClick={again}>
              {t('ui.again')}
            </Button>
          )
        }
        actions={
          <>
            <ActionRow className={styles.actions}>
              <Button variant="quiet" onClick={() => edit(true)}>
                {t('ui.editDetails')}
              </Button>
              <Privacy id={result.id} tea={result.tea.name} />
              <IconButton
                glyph="Trash2"
                aria-label={t('ui.moveTrash')}
                disabled={moving}
                onClick={remove}
              />
            </ActionRow>
            {error && <Alert>{error}</Alert>}
          </>
        }
      />
      {editing && <Correction result={result} update={update} cancel={close} done={close} />}
    </>
  );
}

function Correction({
  result,
  update,
  done,
  cancel,
}: {
  cancel: () => void;
  result: Display;
  done: () => void;
  update: OwnerProps['update'];
}) {
  const { t } = useTranslation();
  const [value, set] = useState<Metadata>({
    rating: result.rating,
    notes: result.notes,
    brewing: Object.fromEntries(result.groups.map((g) => [g.number || 0, g])),
  });
  const [error, warn] = useState('');
  const [busy, setBusy] = useState(false);
  const keys = result.groups.map((g) => g.number || 0);
  return (
    <Dialog
      open
      aria-labelledby="edit-title"
      onClose={() => {
        if (!busy) cancel();
      }}
    >
      <DialogTitle id="edit-title">{t('ui.editDetails')}</DialogTitle>
      <DialogContent>
        <form
          style={{ width: '100%' }}
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            setBusy(true);
            try {
              await update(parameters(value, keys));
              done();
            } catch (e) {
              warn(e instanceof Error ? e.message : t('ui.fetchError'));
              setBusy(false);
            }
          }}
        >
          <fieldset disabled={busy} style={{ padding: 0, margin: 0, border: 0, minWidth: 0 }}>
            <MetadataForm value={value} keys={keys} change={set} />
          </fieldset>
          {error && <Alert>{error}</Alert>}
          <ActionRow>
            <Button variant="primary" type="submit" busy={busy}>
              {t('ui.apply')}
            </Button>
            <Button disabled={busy} onClick={cancel}>
              {t('ui.cancel')}
            </Button>
          </ActionRow>
        </form>
      </DialogContent>
    </Dialog>
  );
}
