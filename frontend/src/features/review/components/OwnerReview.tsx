import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ActionRow, Alert, Button, Dialog, IconButton } from '@/design-system';
import { DialogContent, DialogTitle } from '@/design-system/overlays';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { parameters } from '@/shared/models/tasting';
import type { Display, Metadata } from '@/shared/types/tasting';
import { Result } from '@/design-system/organisms/Result/Result';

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
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>('.workspace .switch')?.focus();
      }
    });
  }

  const startEditing = () => edit(true);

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
              <Button variant="quiet" onClick={startEditing}>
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
      {editing && <Correction result={result} update={update} onClose={close} />}
    </>
  );
}

type CorrectionProps = {
  result: Display;
  update: OwnerProps['update'];
  onClose: () => void;
};

function Correction({ result, update, onClose }: CorrectionProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState<Metadata>(() => ({
    rating: result.rating,
    notes: result.notes,
    brewing: Object.fromEntries(result.groups.map((g) => [g.number || 0, g])),
  }));
  const [error, warn] = useState('');
  const [busy, setBusy] = useState(false);
  const keys = result.groups.map((g) => g.number || 0);

  const closeEditor = () => {
    if (!busy) onClose();
  };

  const submitEdit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    try {
      await update(parameters(value, keys));
      onClose();
    } catch (e) {
      warn(e instanceof Error ? e.message : t('ui.fetchError'));
      setBusy(false);
    }
  };

  return (
    <Dialog open aria-labelledby="edit-title" onClose={closeEditor}>
      <DialogTitle id="edit-title">{t('ui.editDetails')}</DialogTitle>
      <DialogContent>
        <form style={{ width: '100%' }} onSubmit={submitEdit}>
          <fieldset disabled={busy} style={{ padding: 0, margin: 0, border: 0, minWidth: 0 }}>
            <MetadataForm value={value} keys={keys} change={setValue} />
          </fieldset>
          {error && <Alert>{error}</Alert>}
          <ActionRow>
            <Button variant="primary" type="submit" busy={busy}>
              {t('ui.apply')}
            </Button>
            <Button disabled={busy} onClick={onClose}>
              {t('ui.cancel')}
            </Button>
          </ActionRow>
        </form>
      </DialogContent>
    </Dialog>
  );
}
