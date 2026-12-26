import { useTranslation } from 'react-i18next';

import { ArchiveButton, ArchiveDrawer, Button, RestoreButton, TeaRow } from '@/design-system';

import type { useCollection } from '@/features/tea-collection/hooks/useCollection';

type ArchiveProps = {
  archive: ReturnType<typeof useCollection>['archive'];
  busy: boolean;
  restore: (id: number) => void;
};

function ArchivedRows({ archive, busy, restore }: ArchiveProps) {
  const { t } = useTranslation();

  if (archive.failed) {
    return (
      <p role="alert">
        {t('ui.fetchError')}{' '}
        <Button className="btn" onClick={archive.retry}>
          {t('ui.retry')}
        </Button>
      </p>
    );
  }

  if (!archive.rows?.length) {
    return <p>{t(archive.rows ? 'ui.noArchive' : 'ui.loading')}</p>;
  }

  return archive.rows.map((tea) => {
    const restoreTea = () => restore(tea.id);

    return (
      <TeaRow
        key={tea.id}
        name={tea.name}
        details={[tea.type_name, tea.producer].filter(Boolean).join(' · ')}
      >
        <RestoreButton
          label={t('ui.restore') + ' ' + tea.name}
          disabled={busy}
          onRestore={restoreTea}
        />
      </TeaRow>
    );
  });
}

export function TeaArchive(props: ArchiveProps) {
  const { archive } = props;
  const { t } = useTranslation();

  return (
    <>
      <ArchiveButton open={archive.expanded} label={t('ui.showArchive')} onOpen={archive.open} />
      <ArchiveDrawer
        open={archive.expanded}
        onClose={archive.close}
        title={t('ui.archivedTeas')}
        closeLabel={t('ui.close')}
      >
        <small>{t('ui.archiveHelp')}</small>
        {archive.restoreError && <p role="alert">{t('ui.restoreError')}</p>}
        {archive.expanded && <ArchivedRows {...props} />}
      </ArchiveDrawer>
    </>
  );
}
