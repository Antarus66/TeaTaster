import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';

import { Button, FormField, ScrollForm, Select } from '@/design-system';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { api } from '@/shared/http';
import { empty } from '@/domain/tea';
import { TeaForm } from '@/design-system/organisms/TeaForm/TeaForm';

import { useSaveSubmission } from '@/features/tasting/components/Save/useSaveSubmission';
import { useTeaOptions } from '@/features/tasting/hooks/useTeaOptions';
import { useDraft } from '@/features/tasting/hooks/Drafts';

import styles from '@/design-system/styles/phone.module.css';

type SaveProps = {
  owner: string;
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

function OwnerSave({
  owner,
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
  const { sending, missing, error, alert, submit, clearMissingTea, reportInvalidData } =
    useSaveSubmission({ request, refresh, reveal, retryTeaOptions });
  const { teas, types, loaded, failed } = useTeaOptions(owner, attempt, request);
  const savedTea = teas.find((v) => v.id === draft?.tea);
  const tea = draft?.tea ? savedTea : draft?.inline;
  const teaName = tea?.name ?? '';
  const typeName = savedTea?.type_name ?? types.find((type) => type.id === Number(tea?.type))?.name;
  const facts = [typeName, tea?.year].filter(Boolean).join(' · ');
  const id = draft?.id;

  useEffect(() => {
    if (id) setTea?.({ id, name: teaName, facts });
  }, [id, teaName, facts, setTea]);

  if (!draft || !owner) return null;

  const unavailable = draft.tea && loaded && !savedTea;
  const locked = sending || !!draft.pending;
  const hasPicks = Object.keys(draft.picks).length > 0;
  const cannotSubmit = sending || (!draft.pending && (!hasPicks || !!unavailable));

  return (
    <ScrollForm
      id="save-tasting"
      className={`saveForm ${styles.form}`}
      decoration={decoration}
      footer={
        <footer className={styles.footer}>
          {draft.pending && <span role="status">{t('ui.pending')}</span>}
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
      onInvalidCapture={(event) => {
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
      }}
      onSubmit={(event) => {
        event.preventDefault();
        submit(draft, creating);
      }}
    >
      <fieldset disabled={locked}>
        <div>
          <FormField
            label={t('ui.tea')}
            action={
              <Button
                type="button"
                className="quiet"
                variant="quiet"
                aria-expanded={creating}
                onClick={() => {
                  clearMissingTea();
                  create(!creating);
                  void edit((d) => ({
                    ...d,
                    tea: undefined,
                    inline: creating ? undefined : d.inline || empty,
                  }));
                }}
              >
                {t(creating ? 'ui.cancel' : 'ui.newTea')}
              </Button>
            }
          >
            <Select
              density="compact"
              id="tea-choice"
              disabled={!loaded}
              aria-invalid={missing || !!unavailable}
              aria-describedby={missing || unavailable ? 'tea-error' : undefined}
              value={draft.tea || ''}
              onChange={(e) => {
                const tea = Number(e.target.value) || undefined;
                clearMissingTea();
                create(false);
                void edit((d) => ({
                  ...d,
                  tea,
                  inline: tea ? d.inline : undefined,
                }));
              }}
            >
              <option value="">{t('ui.selectTea')}</option>
              {draft.tea && !savedTea && (
                <option disabled value={draft.tea}>
                  #{draft.tea} · {t(loaded ? 'ui.archived' : 'ui.loading')}
                </option>
              )}
              {teas.map((v) => (
                <option key={v.id} value={v.id}>
                  {[v.name, v.type_name, v.producer, v.year].filter(Boolean).join(' · ')}
                </option>
              ))}
            </Select>
          </FormField>
          {(missing || unavailable) && (
            <div id="tea-error" role="alert">
              {t(unavailable ? 'ui.chooseAnother' : 'ui.chooseTea')}
            </div>
          )}
          {failed && (
            <div role="alert">
              {t('ui.fetchError')}{' '}
              <Button type="button" className="btn" onClick={retryTeaOptions}>
                {t('ui.retry')}
              </Button>
            </div>
          )}
          {creating && (
            <TeaForm
              density="compact"
              types={types}
              value={draft.inline || empty}
              change={(inline) => void edit((d) => ({ ...d, inline }))}
            />
          )}
        </div>
        <MetadataForm
          live
          tracking={tracking}
          value={{
            rating: draft.rating,
            notes: draft.notes,
            brewing: draft.brewing,
          }}
          keys={[draft.tracking ? draft.current : 0]}
          change={(m) => void edit((d) => ({ ...d, ...m }))}
        />
      </fieldset>
    </ScrollForm>
  );
}
