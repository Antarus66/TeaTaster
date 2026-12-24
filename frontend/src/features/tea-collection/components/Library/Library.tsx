import { useCollection } from '../../hooks/useCollection';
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
} from '@/design-system';
import { useTranslation } from 'react-i18next';

import { Tea } from '@/domain/tea';
export function Library() {
  const { t } = useTranslation();
  const {
    teas,
    types,
    editing,
    setEditing,
    error,
    setError,
    busy,
    setRevision,
    expanded,
    setExpanded,
    archive,
    setArchive,
    restoreError,
    setRestoreError,
    failed,
    setArchiveFailed,
    saveTea,
  } = useCollection();
  function editor(tea?: Tea) {
    return (
      <form
        className="editor"
        key={tea?.id || 0}
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          void saveTea(tea?.id || 0, {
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
                setEditing(undefined);
                setError(false);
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
            onRestore={() => saveTea(v.id, { archive: false })}
          />
        ) : (
          <div className="teaActions">
            <IconButton
              disabled={busy || editing !== undefined}
              glyph="Pencil"
              aria-label={t('ui.edit') + ' ' + v.name}
              onClick={() => setEditing(v.id)}
            />
            <IconButton
              disabled={busy}
              glyph="Trash2"
              aria-label={t('ui.archive') + ' ' + v.name}
              onClick={() => saveTea(v.id, { archive: true })}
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
          onClick={() => setEditing(0)}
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
              setError(false);
              setRevision((n) => n + 1);
            }}
          >
            {t('ui.retry')}
          </Button>
        </p>
      )}
      <section className="library">
        {editing === 0 && editor()}
        {teas?.map((v) => (v.id === editing ? editor(v) : row(v)))}
      </section>
      <ArchiveButton
        open={expanded}
        label={t('ui.showArchive')}
        onOpen={() => {
          setRestoreError(false);
          setArchive(undefined);
          setArchiveFailed(false);
          setExpanded(true);
        }}
      />
      <ArchiveDrawer
        open={expanded}
        onClose={() => setExpanded(false)}
        title={t('ui.archivedTeas')}
        closeLabel={t('ui.close')}
      >
        <small>{t('ui.archiveHelp')}</small>
        {restoreError && <p role="alert">{t('ui.restoreError')}</p>}
        {expanded &&
          (failed ? (
            <p role="alert">
              {t('ui.fetchError')}{' '}
              <Button className="btn" onClick={() => setRevision((n) => n + 1)}>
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
