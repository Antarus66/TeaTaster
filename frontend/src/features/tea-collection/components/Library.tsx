import { useTranslation } from 'react-i18next';

import {
  ArchiveButton,
  ArchiveDrawer,
  Button,
  IconButton,
  Input,
  ListingLayout,
  RestoreButton,
  Select,
  TeaRow,
} from '@/design-system';
import type { Tea } from '@/domain/tea';

import { useCollection } from '@/features/tea-collection/hooks/useCollection';

type EditorProps = Pick<
  ReturnType<typeof useCollection>,
  'types' | 'busy' | 'saveTea' | 'cancelEdit'
> & { tea?: Tea };

function readTeaEdit(form: HTMLFormElement) {
  const values = new FormData(form);

  return {
    name: String(values.get('name')).trim(),
    type: Number(values.get('type')),
    producer: values.get('producer'),
  };
}

function TeaEditor({ tea, types, busy, saveTea, cancelEdit }: EditorProps) {
  const { t } = useTranslation();

  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        void saveTea(tea?.id || 0, readTeaEdit(e.currentTarget));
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
          <Button type="button" className="btn" disabled={busy} onClick={cancelEdit}>
            {t('ui.cancel')}
          </Button>
        </div>
      </div>
      {tea && <small>{t('ui.teaScope')}</small>}
    </form>
  );
}

export function Library() {
  const { t } = useTranslation();
  const { teas, types, editing, edit, error, busy, archive, retry, saveTea, cancelEdit } =
    useCollection();
  const editorProps = { types, busy, saveTea, cancelEdit };
  const canEdit = !busy && editing === undefined;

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
              disabled={!canEdit}
              glyph="Pencil"
              aria-label={t('ui.edit') + ' ' + v.name}
              onClick={() => edit(v.id)}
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
          disabled={!canEdit}
          onClick={() => edit(0)}
        >
          {t('ui.addTea')}
        </Button>
      </div>
      {error && (
        <p role="alert">
          {t('ui.invalidData')}{' '}
          <Button className="btn" onClick={retry}>
            {t('ui.retry')}
          </Button>
        </p>
      )}
      <section className="library">
        {editing === 0 && <TeaEditor key={0} {...editorProps} />}
        {teas?.map((v) =>
          v.id === editing ? <TeaEditor key={v.id} tea={v} {...editorProps} /> : row(v),
        )}
      </section>
      <ArchiveButton open={archive.expanded} label={t('ui.showArchive')} onOpen={archive.open} />
      <ArchiveDrawer
        open={archive.expanded}
        onClose={archive.close}
        title={t('ui.archivedTeas')}
        closeLabel={t('ui.close')}
      >
        <small>{t('ui.archiveHelp')}</small>
        {archive.restoreError && <p role="alert">{t('ui.restoreError')}</p>}
        {archive.expanded &&
          (archive.failed ? (
            <p role="alert">
              {t('ui.fetchError')}{' '}
              <Button className="btn" onClick={archive.retry}>
                {t('ui.retry')}
              </Button>
            </p>
          ) : archive.rows?.length ? (
            archive.rows.map((v) => row(v, true))
          ) : (
            <p>{t(archive.rows ? 'ui.noArchive' : 'ui.loading')}</p>
          ))}
      </ArchiveDrawer>
    </ListingLayout>
  );
}
