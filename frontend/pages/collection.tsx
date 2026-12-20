import { Button, Input, Select, ListingLayout } from '../design-system';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { api, useSession } from '../components/session';
import { Tea, Kind } from '../components/TeaForm';
export default function Collection() {
  const { user } = useSession(),
    { t } = useTranslation();
  return user ? <Library key={user.id} /> : <ListingLayout>{t('ui.teaLogin')}</ListingLayout>;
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
            <Input name="name" required maxLength={160} pattern=".*\S.*" defaultValue={tea?.name} />
          </label>
          <label>
            {t('ui.type')}
            <Select name="type" required defaultValue={tea?.type || ''}>
              <option value="">{t('ui.selectType')}</option>
              {types.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </Select>
          </label>
          <label>
            {t('ui.producer')}
            <Input name="producer" maxLength={160} defaultValue={tea?.producer} />
          </label>
          <div className="actions">
            <Button type="submit" disabled={busy} variant="primary" className="btn primary">
              {t('ui.save')}
            </Button>
            <Button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => {
                edit(undefined);
                warn(false);
              }}
            >
              {t('ui.cancel')}
            </Button>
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
            <Button
              disabled={busy || editing !== undefined}
              className="btn"
              onClick={() => edit(v.id)}
            >
              {t('ui.edit')}
            </Button>
            <Button
              disabled={busy}
              variant="quiet"
              className="quiet"
              onClick={() => send(v.id, { archive: true }, true)}
            >
              {t('ui.archive')}
            </Button>
          </div>
        )}
      </div>
    );
  }
  return (
    <ListingLayout className="paper listing">
      <div className="title">
        <h1>{t('ui.myTeas')}</h1>
        <Button
          variant="primary"
          className="btn primary"
          disabled={busy || editing !== undefined}
          onClick={() => edit(0)}
        >
          {t('ui.addTea')}
        </Button>
      </div>
      {error && (
        <p role="alert">
          {t('ui.invalidData')}{' '}
          <Button
            className="btn"
            onClick={() => {
              warn(false);
              refresh((n) => n + 1);
            }}
          >
            {t('ui.retry')}
          </Button>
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
          <Button
            variant="quiet"
            className="quiet"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {t(expanded ? 'ui.hideArchive' : 'ui.showArchive')}
          </Button>
          <small>{t('ui.archiveHelp')}</small>
        </footer>
        {expanded &&
          (failed ? (
            <p role="alert">
              {t('ui.fetchError')}{' '}
              <Button className="btn" onClick={() => refresh((n) => n + 1)}>
                {t('ui.retry')}
              </Button>
            </p>
          ) : archive?.length ? (
            archive.map((v) => row(v, true))
          ) : (
            <p>{t(archive ? 'ui.noArchive' : 'ui.loading')}</p>
          ))}
      </section>
    </ListingLayout>
  );
}
