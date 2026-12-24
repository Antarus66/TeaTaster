import { invalidMeasurement } from '../../models/measurements';
import { saveTasting, receiptRevision } from '../../services/saveTasting';
import { useTeaOptions } from '../../hooks/useTeaOptions';
import { Button, FormField, ScrollForm, Select } from '@/design-system';
import styles from '@/design-system/styles/phone.module.css';
import { useTranslation } from 'react-i18next';
import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { useEffect, useRef, useState } from 'react';
import { useRequestFullWheel } from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import { validNumber } from '../../models/selections';
import { useDraft } from '../../hooks/Drafts';
import { api, Failure } from '@/shared/http';
import { empty } from '@/domain/tea';
import { TeaForm } from '@/design-system/organisms/TeaForm/TeaForm';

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
  const requestFullWheel = useRequestFullWheel();
  const { draft, edit, acknowledge } = useDraft();
  const submitting = useRef(false);
  const [sending, busy] = useState(false);
  const [creating, create] = useState(!!draft?.inline && !draft.tea);
  const [attempt, retry] = useState(0);
  const [missing, invalid] = useState(false);
  const [error, warn] = useState('');
  const alert = useRef<HTMLDivElement>(null);
  const revealError = useRef(false);
  useEffect(() => {
    if (!error || !revealError.current) return;
    revealError.current = false;
    alert.current?.scrollIntoView?.({ block: 'nearest' });
  }, [error]);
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
  const unavailable = draft.tea && loaded && !teas.some((v) => v.id === draft.tea);
  const locked = sending || !!draft.pending;
  const send = async () => {
    if (!navigator.onLine) {
      warn('ui.offline');
      return;
    }
    if (!draft.pending) {
      if (!draft.tea && !creating) {
        invalid(true);
        reveal?.();
        requestAnimationFrame(() => document.getElementById('tea-choice')?.focus());
        return;
      }
      const k = invalidMeasurement(draft);
      if (k !== undefined) {
        reveal?.();
        if (validNumber(k)) await edit((d) => ({ ...d, current: k }));
        requestAnimationFrame(() =>
          document.querySelector<HTMLInputElement>('.saveForm input:invalid')?.focus(),
        );
        warn('ui.invalidMeasurement');
        return;
      }
    }
    busy(true);
    warn('');
    const pendingRevision = receiptRevision(draft);
    try {
      const result = await saveTasting(draft, { request, edit, acknowledge, refresh });
      if (result === 'changed') {
        requestFullWheel();
        reveal?.();
        revealError.current = true;
        warn('ui.changedBeforeSave');
        return;
      }
    } catch (e) {
      requestFullWheel();
      revealError.current = true;
      if (e instanceof Failure && e.status === 400) {
        // Keep the rejection visible when the pending lock releases on a compact screen.
        reveal?.();
        await edit((d) =>
          d.owner === draft.owner &&
          d.id === draft.id &&
          d.revision === pendingRevision &&
          d.pending
            ? { ...d, pending: undefined }
            : d,
        );
        warn('ui.invalidData');
        retry((n) => n + 1);
      } else if (e instanceof Failure && e.status === 409) warn('ui.conflict');
      else if (e instanceof Failure && e.status === 403) refresh();
      else warn('ui.uncertain');
    } finally {
      busy(false);
    }
  };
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
            disabled={
              sending || (!draft.pending && (!Object.keys(draft.picks).length || !!unavailable))
            }
          >
            {t(draft.pending ? 'ui.retrySave' : 'ui.saveTasting')}
          </Button>
          <small>{t(phone ? 'ui.shortLocal' : 'ui.local')}</small>
        </footer>
      }
      onInvalidCapture={(event) => {
        if (!phone) return;
        event.preventDefault();
        const field = event.target as HTMLInputElement;
        if (field !== event.currentTarget.querySelector(':invalid:not(fieldset)')) return;
        reveal?.();
        warn('ui.invalidData');
        requestAnimationFrame(() => {
          field.focus();
          field.scrollIntoView({ block: 'nearest' });
        });
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (submitting.current || sending) return;
        submitting.current = true;
        void send().finally(() => {
          submitting.current = false;
        });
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
                  invalid(false);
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
                invalid(false);
                create(false);
                void edit((d) => ({
                  ...d,
                  tea,
                  inline: tea ? d.inline : undefined,
                }));
              }}
            >
              <option value="">{t('ui.selectTea')}</option>
              {draft.tea && !teas.some((v) => v.id === draft.tea) && (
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
              <Button type="button" className="btn" onClick={() => retry((n) => n + 1)}>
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
