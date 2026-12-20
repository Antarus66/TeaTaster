import { useTranslation } from 'react-i18next';
import { MetadataForm, numbers, submission } from './Metadata';
import { useEffect, useState } from 'react';
import { validNumber } from '../models/drafts';
import { useDraft } from './Drafts';
import { api, useSession, Failure } from './session';
import { empty, TeaForm, Tea, Kind } from './TeaForm';

export default function Save() {
  const { t } = useTranslation();
  const { user, login, refresh } = useSession();
  const { draft, edit, acknowledge } = useDraft();
  const [sending, busy] = useState(false);
  const [creating, create] = useState(!!draft?.inline && !draft.tea);
  const [attempt, retry] = useState(0);
  const [loaded, loadedSet] = useState(false);
  const [failed, fail] = useState(false);
  const [missing, invalid] = useState(false);
  const [error, warn] = useState('');
  const [teas, list] = useState<Tea[]>([]);
  const [types, options] = useState<Kind[]>([]);
  const owner = user?.id;
  useEffect(() => {
    if (!owner) return;
    let current = true;
    Promise.all([api<Tea[]>('teas/'), api<Kind[]>('tea-types/')])
      .then(([a, b]) => {
        if (current) {
          list(a);
          options(b);
          loadedSet(true);
          fail(false);
        }
      })
      .catch(() => {
        if (current) fail(true);
      });
    return () => {
      current = false;
    };
  }, [owner, attempt]);
  if (!draft) return null;
  if (!user)
    return (
      <>
        <button
          className="btn primary"
          onClick={() => (navigator.onLine ? login() : warn('ui.offline'))}
        >
          {t('ui.loginSave')}
        </button>
        {error && <div role="alert">{t(error)}</div>}
        <small>{t('ui.local')}</small>
      </>
    );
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
        document.getElementById('tea-choice')?.focus();
        return;
      }
      for (const k of numbers(draft)) {
        if (
          Object.values(draft.brewing?.[k] || {}).some(
            (v) => v != null && v !== '' && (!Number.isFinite(Number(v)) || Number(v) <= 0),
          )
        ) {
          if (validNumber(k)) await edit((d) => ({ ...d, current: k }));
          requestAnimationFrame(() =>
            document.querySelector<HTMLInputElement>('.saveForm input:invalid')?.focus(),
          );
          warn('ui.invalidMeasurement');
          return;
        }
      }
    }
    busy(true);
    warn('');
    try {
      const pending = draft.pending || submission(draft);
      if (!draft.pending && !(await edit((d) => ({ ...d, pending }))))
        throw Error('Local write failed');
      const session = await api<{ user: { id: string } | null }>('session/');
      if (session.user?.id !== draft.owner) {
        refresh();
        throw Error('Sign in again to save');
      }
      const receipt = await api<{ draft_id: string; id: number }>('tastings/', pending);
      if (receipt.draft_id !== draft.id || !receipt.id) throw Error('Unexpected receipt');
      await acknowledge(draft.id, draft.revision + (draft.pending ? 0 : 1), receipt.id);
    } catch (e) {
      if (e instanceof Failure && e.status === 400) {
        await edit((d) => ({ ...d, pending: undefined }));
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
    <form
      className="saveForm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!sending) void send();
      }}
    >
      <fieldset disabled={locked}>
        <div>
          <label>
            {t('ui.tea')}
            <select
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
            </select>
          </label>
          {(missing || unavailable) && (
            <div id="tea-error" role="alert">
              {t(unavailable ? 'ui.chooseAnother' : 'ui.chooseTea')}
            </div>
          )}
          {failed && (
            <div role="alert">
              {t('ui.fetchError')}{' '}
              <button type="button" className="btn" onClick={() => retry((n) => n + 1)}>
                {t('ui.retry')}
              </button>
            </div>
          )}
          <button
            type="button"
            className="quiet"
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
          </button>
          {creating && (
            <TeaForm
              types={types}
              value={draft.inline || empty}
              change={(inline) => void edit((d) => ({ ...d, inline }))}
            />
          )}
        </div>
        <MetadataForm
          live
          value={{
            rating: draft.rating,
            notes: draft.notes,
            brewing: draft.brewing,
          }}
          keys={[draft.tracking ? draft.current : 0]}
          change={(m) => void edit((d) => ({ ...d, ...m }))}
        />
      </fieldset>
      <footer>
        {draft.pending && <span role="status">{t('ui.pending')}</span>}
        {error && <div role="alert">{t(error)}</div>}
        <button
          className="btn primary"
          disabled={
            sending || (!draft.pending && (!Object.keys(draft.picks).length || !!unavailable))
          }
        >
          {t(draft.pending ? 'ui.retrySave' : 'ui.saveTasting')}
        </button>
        <small>{t('ui.local')}</small>
      </footer>
    </form>
  );
}
