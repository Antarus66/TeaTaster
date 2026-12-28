import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

import { Button, ScrollForm } from '@/design-system';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { api } from '@/shared/http';
import type { Draft } from '@/features/tasting/models/draft';
import type { Metadata } from '@/shared/types/tasting';
import { TeaPicker } from '@/features/tasting/components/Save/TeaPicker';

import { useSaveSubmission } from '@/features/tasting/components/Save/useSaveSubmission';
import type { BeforeSave } from '@/features/tasting/services/saveTasting';
import { useTeaOptions } from '@/features/tasting/hooks/useTeaOptions';
import { useDraft } from '@/features/tasting/hooks/useDraft';

import styles from '@/design-system/styles/phone.module.css';
import formsStyles from '@/design-system/styles/layout/forms.module.css';

type SaveProps = {
  owner: string;
  beforeSave?: BeforeSave;
  refresh: () => void;
  request?: typeof api;
  phone?: boolean;
  tracking?: React.ReactNode;
  decoration?: React.ReactNode;
  reveal?: () => void;
  setTea?: (selection: { id: string; name: string; facts?: string }) => void;
};

export default function Save(props: SaveProps) {
  return <OwnerSave key={props.owner} {...props} />;
}

function useSelectedTea(
  draft: Draft | undefined,
  options: ReturnType<typeof useTeaOptions>,
  setTea: SaveProps['setTea'],
) {
  const { teas, types, loaded } = options;
  const savedTea = teas.find((v) => v.id === draft?.tea);
  const tea = draft?.tea ? savedTea : draft?.inline;
  const teaName = tea?.name ?? '';
  const typeName = savedTea?.type_name ?? types.find((type) => type.id === Number(tea?.type))?.name;
  const facts = [typeName, tea?.year].filter(Boolean).join(' · ');
  const id = draft?.id;

  useEffect(() => {
    if (id) setTea?.({ id, name: teaName, facts });
  }, [id, teaName, facts, setTea]);

  return { unavailable: !!draft?.tea && loaded && !savedTea };
}

function OwnerSave({
  owner,
  beforeSave,
  refresh,
  request = api,
  phone = false,
  tracking,
  decoration,
  reveal,
  setTea,
}: SaveProps) {
  const { t } = useTranslation();
  const { draft, edit } = useDraft();
  const [creating, create] = useState(!!draft?.inline && !draft.tea);
  const [attempt, setAttempt] = useState(0);
  const retryTeaOptions = () => setAttempt((n) => n + 1);
  const { sending, waiting, missing, error, alert, submit, clearMissingTea, reportInvalidData } =
    useSaveSubmission({ request, refresh, reveal, retryTeaOptions, beforeSave });
  const options = useTeaOptions(owner, attempt, request);
  const { unavailable } = useSelectedTea(draft, options, setTea);

  if (!draft || !owner) return null;

  const locked = sending || !!draft.pending;
  const hasPicks = Object.keys(draft.picks).length > 0;
  const cannotSubmit = sending || (!draft.pending && (!hasPicks || unavailable));

  const showInvalidField = (event: React.SyntheticEvent<HTMLFormElement>) => {
    if (!phone) return;

    event.preventDefault();
    const field = event.currentTarget.querySelector<HTMLElement>(':invalid:not(fieldset)');

    if (!field || field !== event.target) return;

    reveal?.();
    reportInvalidData();
    requestAnimationFrame(() => {
      field.focus();
      field.scrollIntoView({ block: 'nearest' });
    });
  };

  const submitForm = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(draft, creating);
  };

  const changeMetadata = (m: Metadata) => void edit((d) => ({ ...d, ...m }));

  return (
    <ScrollForm
      id="save-tasting"
      className={`saveForm ${formsStyles.saveForm} ${styles.form}`}
      decoration={decoration}
      footer={
        <footer className={styles.footer}>
          {draft.pending && <span role="status">{t('ui.pending')}</span>}
          {waiting && <span role="status">{t('ui.loading')}</span>}
          {error && (
            <div ref={alert} role="alert">
              {t(error)}
            </div>
          )}
          <Button
            className="btn primary"
            variant="primary"
            type="submit"
            form="save-tasting"
            disabled={cannotSubmit}
          >
            {t(draft.pending ? 'ui.retrySave' : 'ui.saveTasting')}
          </Button>
          <small>{t(phone ? 'ui.shortLocal' : 'ui.local')}</small>
        </footer>
      }
      onInvalidCapture={showInvalidField}
      onSubmit={submitForm}
    >
      <fieldset disabled={locked}>
        <TeaPicker
          options={options}
          draft={draft}
          unavailable={unavailable}
          creating={creating}
          setCreating={create}
          missing={missing}
          clearMissingTea={clearMissingTea}
          retryTeaOptions={retryTeaOptions}
        />
        <MetadataForm
          live
          tracking={tracking}
          value={{
            rating: draft.rating,
            notes: draft.notes,
            brewing: draft.brewing,
          }}
          keys={[draft.tracking ? draft.current : 0]}
          change={changeMetadata}
        />
      </fieldset>
    </ScrollForm>
  );
}
