import {
  ArchiveButton,
  ArchiveDrawer,
  RestoreButton,
  TeaRow,
  IconButton,
  Button,
  Input,
  Select,
  ListingLayout,
} from '../design-system';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { api,sendRequest } from '@/shared/http';
import { useSession } from '../components/session';
import { readList } from '@/shared/http';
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
    [restoreError, setRestoreError] = useState(false),
    [failed, fail] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([readList<Tea>(api, 'teas/', () => active), api<Kind[]>('tea-types/')])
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
    readList<Tea>(api, 'teas/?archived=true', () => active)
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
  async function send(id: number, data: object) {
    const restoring = 'archive' in data && data.archive === false;
    setRestoreError(false);
    setBusy(true);
    warn(false);
    try {
      await sendRequest(id ? 'teas/' + id + '/' : 'teas/', data, id ? 'PATCH' : 'POST');
      if (!('archive' in data)) edit(undefined);
      if (restoring) setArchive((rows) => rows?.filter((row) => row.id !== id));
      refresh((n) => n + 1);
    } catch {
      if (restoring) setRestoreError(true);
      else warn(true);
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
  function row(v: Tea, archived = false) {
    return (
      <TeaRow
        key={v.id}
        name={v.name}
        details={[v.type_name, v.producer].filter(Boolean).join(' · ')}
      >
        {archived ? (
          <RestoreButton
            label={t('ui.restore') + ' ' + v.name}
            disabled={busy}
            onRestore={() => send(v.id, { archive: false })}
          />
        ) : (
          <div className="teaActions">
            <IconButton
              disabled={busy || editing !== undefined}
              glyph="Pencil"
              aria-label={t('ui.edit') + ' ' + v.name}
              onClick={() => edit(v.id)}
            />
            <IconButton
              disabled={busy}
              glyph="Trash2"
              aria-label={t('ui.archive') + ' ' + v.name}
              onClick={() => send(v.id, { archive: true })}
            />
          </div>
        )}
      </TeaRow>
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
        {editing === 0 && editor()}
        {teas.map((v) => (v.id === editing ? editor(v) : row(v)))}
      </section>
      <ArchiveButton
        open={expanded}
        label={t('ui.showArchive')}
        onOpen={() => {
          setRestoreError(false);
          setArchive(undefined);
          fail(false);
          expand(true);
        }}
      />
      <ArchiveDrawer
        open={expanded}
        onClose={() => expand(false)}
        title={t('ui.archivedTeas')}
        closeLabel={t('ui.close')}
      >
        <small>{t('ui.archiveHelp')}</small>
        {restoreError && <p role="alert">{t('ui.restoreError')}</p>}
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
      </ArchiveDrawer>
    </ListingLayout>
  );
}
