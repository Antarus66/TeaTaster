import { useTranslation } from 'react-i18next';
import { MetadataForm, numbers, submission } from './Metadata';
import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useDraft } from './Drafts';
import { api, useSession, Failure } from './session';
import { empty, TeaForm, Tea, Kind } from './TeaForm';

export default function Save() {
  const { t } = useTranslation();
  const { user, login, refresh } = useSession();
  const { draft, edit, acknowledge } = useDraft();
  const [sending, busy] = useState(false);
  const [open, show] = useState(false);
  const [error, warn] = useState('');
  const [teas, list] = useState<Tea[]>([]);
  const [types, options] = useState<Kind[]>([]);
  const id = draft?.id;
  function start() {
    if (!navigator.onLine) {
      warn('Saving requires a connection.');
      show(true);
      return;
    }
    if (!user) {
      sessionStorage.setItem('saveAfterLogin', id!);
      login();
      return;
    }
    sessionStorage.removeItem('saveAfterLogin');
    show(true);
    warn('');
    api<Tea[]>('teas/')
      .then(list)
      .catch((e) => warn(e.message));
    api<Kind[]>('tea-types/')
      .then(options)
      .catch((e) => warn(e.message));
  }
  useEffect(() => {
    if (user && id && sessionStorage.getItem('saveAfterLogin') === id) queueMicrotask(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);
  if (!draft) return null;
  const send = async () => {
    if (!navigator.onLine) {
      warn('Saving requires a connection.');
      return;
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
        warn(e.message);
        if (draft.tea)
          api<Tea[]>('teas/')
            .then(list)
            .catch((e) => warn(e.message));
      } else if (e instanceof Failure && e.status === 409)
        warn(
          'A different tasting was already saved for this draft. Your local copy has been kept.',
        );
      else if (e instanceof Failure && e.status === 403) refresh();
      else warn('Save not confirmed. Retry the original request.');
    } finally {
      busy(false);
    }
  };
  const unavailable = draft.tea && !teas.some((t) => t.id === draft.tea);
  return (
    <>
      <button onClick={start} disabled={!Object.keys(draft.picks).length}>
        {t('ui.save')}
      </button>
      <Dialog open={open} onClose={() => !sending && show(false)} fullWidth>
        <DialogTitle>{t('ui.saveTasting')}</DialogTitle>
        <DialogContent>
          <form
            id="save-tasting"
            onSubmit={(event) => {
              event.preventDefault();
              if (user && !sending) void send();
            }}
          >
            {user && (
              <>
                <fieldset disabled={!!draft.pending}>
                  <div className="fields">
                    <label>
                      {t('ui.personalTea')}
                      <select
                        value={draft.tea || ''}
                        onChange={(e) => {
                          const tea = Number(e.target.value) || undefined;
                          void edit((d) => ({ ...d, tea }));
                        }}
                      >
                        {unavailable && (
                          <option value={draft.tea} disabled>
                            {t('ui.archived')}
                          </option>
                        )}
                        <option value="">{t('ui.createTea')}</option>
                        {teas.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} · {t.type_name} {t.producer} {t.year}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {unavailable && <p role="alert">{t('ui.chooseAnother')}</p>}
                  {!draft.tea && (
                    <TeaForm
                      types={types}
                      value={draft.inline || empty}
                      change={(inline) => void edit((d) => ({ ...d, inline }))}
                    />
                  )}
                  <MetadataForm
                    value={draft}
                    keys={numbers(draft)}
                    change={(m) => void edit((d) => ({ ...d, ...m }))}
                  />
                </fieldset>
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </form>
        </DialogContent>
        <DialogActions>
          {user && (
            <button
              disabled={sending || (!draft.pending && !!unavailable)}
              type="submit"
              form="save-tasting"
            >
              {draft.pending ? t('ui.retrySave') : t('ui.confirmSave')}
            </button>
          )}
          <button disabled={sending} onClick={() => show(false)}>
            {t('ui.cancel')}
          </button>
        </DialogActions>
      </Dialog>
    </>
  );
}
