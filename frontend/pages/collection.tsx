import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { api, useSession } from '../components/session';
import { Tea, Kind } from '../components/TeaForm';
export default function Collection() {
  const { user } = useSession(),
    { t } = useTranslation();
  return user ? <Library key={user.id} /> : <main>{t('ui.teaLogin')}</main>;
}
function Library() {
  const { t } = useTranslation();
  const [teas, list] = useState<Tea[]>([]),
    [types, options] = useState<Kind[]>([]),
    [editing, edit] = useState<number>(),
    [error, warn] = useState(false),
    [busy, setBusy] = useState(false),
    [revision, refresh] = useState(0),
    [expanded, expand] = useState(false),
    [archive, setArchive] = useState<Tea[]>(),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([api<Tea[]>('teas/'), api<Kind[]>('tea-types/')])
      .then(([rows, kinds]) => {
        if (active) {
          list(rows);
          options(kinds);
        }
      })
      .catch(() => {
        if (active) warn(true);
      });
    return () => {
      active = false;
    };
  }, [revision]);
  useEffect(() => {
    if (!expanded) return;
    let active = true;
    api<Tea[]>('teas/?archived=true')
      .then((rows) => {
        if (active) {
          setArchive(rows);
          fail(false);
        }
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [expanded, revision]);
  async function send(id: number, data: object, archiving = false) {
    setBusy(true);
    warn(false);
    try {
      await api(id ? 'teas/' + id + '/' : 'teas/', data, id ? 'PATCH' : 'POST');
      if (!archiving) edit(undefined);
      refresh((n) => n + 1);
    } catch {
      warn(true);
    } finally {
      setBusy(false);
    }
  }
  function editor(tea?: Tea) {
    return (
      <form
        className="editor"
        key={tea?.id || 0}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void send(tea?.id || 0, {
            name: String(f.get('name')).trim(),
            type: Number(f.get('type')),
            producer: f.get('producer'),
          });
        }}
      >
        <div className="teaRow">
          <label>
            {t('ui.name')}
            <input name="name" required maxLength={160} pattern=".*\S.*" defaultValue={tea?.name} />
          </label>
          <label>
            {t('ui.type')}
            <select name="type" required defaultValue={tea?.type || ''}>
              <option value="">{t('ui.selectType')}</option>
              {types.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('ui.producer')}
            <input name="producer" maxLength={160} defaultValue={tea?.producer} />
          </label>
          <div className="actions">
            <button disabled={busy} className="btn primary">
              {t('ui.save')}
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => {
                edit(undefined);
                warn(false);
              }}
            >
              {t('ui.cancel')}
            </button>
          </div>
        </div>
        {tea && <small>{t('ui.teaScope')}</small>}
      </form>
    );
  }
  function row(v: Tea, readOnly = false) {
    return (
      <div key={v.id} className="teaRow">
        <strong>{v.name}</strong>
        <span data-label={t('ui.type')}>{v.type_name}</span>
        {v.producer ? <span data-label={t('ui.producer')}>{v.producer}</span> : <span />}
        {!readOnly && (
          <div className="actions">
            <button
              disabled={busy || editing !== undefined}
              className="btn"
              onClick={() => edit(v.id)}
            >
              {t('ui.edit')}
            </button>
            <button
              disabled={busy}
              className="quiet"
              onClick={() => send(v.id, { archive: true }, true)}
            >
              {t('ui.archive')}
            </button>
          </div>
        )}
      </div>
    );
  }
  return (
    <main className="paper listing">
      <div className="title">
        <h1>{t('ui.myTeas')}</h1>
        <button
          className="btn primary"
          disabled={busy || editing !== undefined}
          onClick={() => edit(0)}
        >
          {t('ui.addTea')}
        </button>
      </div>
      {error && (
        <p role="alert">
          {t('ui.invalidData')}{' '}
          <button
            className="btn"
            onClick={() => {
              warn(false);
              refresh((n) => n + 1);
            }}
          >
            {t('ui.retry')}
          </button>
        </p>
      )}
      <section className="library">
        <div className="teaRow headings">
          <span>{t('ui.tea')}</span>
          <span>{t('ui.type')}</span>
          <span>{t('ui.producer')}</span>
        </div>
        {editing === 0 && editor()}
        {teas.map((v) => (v.id === editing ? editor(v) : row(v)))}
        <footer>
          <button className="quiet" aria-expanded={expanded} onClick={() => expand(!expanded)}>
            {t(expanded ? 'ui.hideArchive' : 'ui.showArchive')}
          </button>
          <small>{t('ui.archiveHelp')}</small>
        </footer>
        {expanded &&
          (failed ? (
            <p role="alert">
              {t('ui.fetchError')}{' '}
              <button className="btn" onClick={() => refresh((n) => n + 1)}>
                {t('ui.retry')}
              </button>
            </p>
          ) : archive?.length ? (
            archive.map((v) => row(v, true))
          ) : (
            <p>{t(archive ? 'ui.noArchive' : 'ui.loading')}</p>
          ))}
      </section>
    </main>
  );
}
