import { useTranslation } from 'react-i18next';

import { Button, IconButton, Input, ListingLayout, Select, TeaRow } from '@/design-system';
import type { Tea } from '@/shared/types/tea';

import { TeaArchive } from '@/features/tea-collection/components/Library/TeaArchive';
import { useCollection } from '@/features/tea-collection/hooks/useCollection';

import collectionStyles from '@/features/tea-collection/components/Library/Library.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

type EditorProps = Pick<
  ReturnType<typeof useCollection>,
  'types' | 'busy' | 'saveTea' | 'cancelEdit'
> & { tea?: Tea };

function readTeaEdit(form: HTMLFormElement) {
  const values = new FormData(form);
  const producer = values.get('producer');

  return {
    name: String(values.get('name')).trim(),
    type: Number(values.get('type')),
    producer: typeof producer === 'string' ? producer : '',
  };
}

function TeaEditor({ tea, types, busy, saveTea, cancelEdit }: EditorProps) {
  const { t } = useTranslation();

  const submitTea = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    void saveTea(tea?.id || 0, readTeaEdit(e.currentTarget));
  };

  const typeOptions = types.map((v) => (
    <option key={v.id} value={v.id}>
      {v.name}
    </option>
  ));

  return (
    <form className={`editor ${collectionStyles.editor}`} onSubmit={submitTea}>
      <div className={`teaRow ${collectionStyles.teaRow}`}>
        <label>
          {t('ui.name')}
          <Input name="name" required maxLength={160} pattern=".*\S.*" defaultValue={tea?.name} />
        </label>
        <label>
          {t('ui.type')}
          <Select name="type" required defaultValue={tea?.type || ''}>
            <option value="">{t('ui.selectType')}</option>
            {typeOptions}
          </Select>
        </label>
        <label>
          {t('ui.producer')}
          <Input name="producer" maxLength={160} defaultValue={tea?.producer} />
        </label>
        <div className={`actions ${listingStyles.actions}`}>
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

type RowProps = {
  tea: Tea;
  busy: boolean;
  canEdit: boolean;
  edit: (id: number) => void;
  saveTea: EditorProps['saveTea'];
};

function CollectionRow({ tea, busy, canEdit, edit, saveTea }: RowProps) {
  const { t } = useTranslation();
  const editTea = () => edit(tea.id);

  const archiveTea = () => saveTea(tea.id, { archive: true });

  return (
    <TeaRow name={tea.name} details={[tea.type_name, tea.producer].filter(Boolean).join(' · ')}>
      <div className={`teaActions ${collectionStyles.teaActions}`}>
        <IconButton
          disabled={!canEdit}
          glyph="Pencil"
          aria-label={t('ui.edit') + ' ' + tea.name}
          onClick={editTea}
        />
        <IconButton
          disabled={busy}
          glyph="Trash2"
          aria-label={t('ui.archive') + ' ' + tea.name}
          onClick={archiveTea}
        />
      </div>
    </TeaRow>
  );
}

export function Library() {
  const { t } = useTranslation();
  const { teas, types, editing, edit, error, busy, archive, retry, saveTea, cancelEdit } =
    useCollection();
  const editorProps = { types, busy, saveTea, cancelEdit };
  const canEdit = !busy && editing === undefined;
  const rowProps = { busy, canEdit, edit, saveTea };

  const addTea = () => edit(0);

  const restoreTea = (id: number) => saveTea(id, { archive: false });

  const activeRows = teas?.map((tea) =>
    tea.id === editing ? (
      <TeaEditor key={tea.id} tea={tea} {...editorProps} />
    ) : (
      <CollectionRow key={tea.id} tea={tea} {...rowProps} />
    ),
  );

  return (
    <ListingLayout className={`paper listing ${listingStyles.paper} ${listingStyles.listing}`}>
      <div className={`title ${listingStyles.title}`}>
        <h1>{t('ui.myTeas')}</h1>
        <Button variant="primary" className="btn primary" disabled={!canEdit} onClick={addTea}>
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
      <section className={`library ${collectionStyles.library}`}>
        {editing === 0 && <TeaEditor key={0} {...editorProps} />}
        {activeRows}
      </section>
      <TeaArchive archive={archive} busy={busy} restore={restoreTea} />
    </ListingLayout>
  );
}
