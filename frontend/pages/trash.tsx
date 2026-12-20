import { DialogTitle, DialogActions } from '../design-system/overlays';
import { Button, Heading, RecordCard, ListingLayout, Dialog } from '../design-system';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Summary } from '../components/Result';
import { api, useSession } from '../components/session';

export default function Trash() {
  const { t } = useTranslation();
  const { user } = useSession();
  return user ? (
    <Bin key={user.id} />
  ) : (
    <ListingLayout className="paper listing">{t('ui.trashLogin')}</ListingLayout>
  );
}

function Bin() {
  const { t } = useTranslation();
  const [items, set] = useState<Summary[]>([]);
  const [ids, confirm] = useState<number[]>([]);
  const [error, warn] = useState('');
  function load() {
    api<Summary[]>('trash/')
      .then(set)
      .catch((e) => warn(e.message));
  }
  useEffect(load, []);
  async function update(path: string, data = {}) {
    try {
      await api(path, data);
      confirm([]);
      load();
    } catch (e) {
      warn((e as Error).message);
    }
  }
  return (
    <ListingLayout className="paper listing">
      <Link href="/">{t('ui.history')}</Link>
      <Heading size="page" level={1}>
        {t('ui.trash')}
      </Heading>
      {error && <p role="alert">{error}</p>}
      {items.length ? (
        <Button onClick={() => confirm(items.map((i) => i.id))}>{t('ui.emptyTrash')}</Button>
      ) : (
        <p>{t('ui.empty')}</p>
      )}
      {items.map((i) => (
        <RecordCard className="record" key={i.id}>
          {i.tea.name} · {new Date(i.started_at).toLocaleString()}
          <Button onClick={() => update('tastings/' + i.id + '/restore/')}>
            {t('ui.restore')}
          </Button>
        </RecordCard>
      ))}
      <Dialog open={!!ids.length} onClose={() => confirm([])}>
        <DialogTitle>{t('ui.deletePrompt', { total: ids.length })}</DialogTitle>
        <DialogActions>
          <Button onClick={() => confirm([])}>{t('ui.cancel')}</Button>
          <Button onClick={() => update('trash/empty/', { ids })}>{t('ui.delete')}</Button>
        </DialogActions>
      </Dialog>
    </ListingLayout>
  );
}
