import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogActions } from '@mui/material';
import Link from 'next/link';
import { Summary } from '../components/Result';
import { api, useSession } from '../components/session';

export default function Trash() {
  const { t } = useTranslation();
  const { user } = useSession();
  return user ? <Bin key={user.id} /> : <main>{t('ui.trashLogin')}</main>;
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
    <main>
      <Link href="/">{t('ui.history')}</Link>
      <h1>{t('ui.trash')}</h1>
      {error && <p role="alert">{error}</p>}
      {items.length ? (
        <button onClick={() => confirm(items.map((i) => i.id))}>{t('ui.emptyTrash')}</button>
      ) : (
        <p>{t('ui.empty')}</p>
      )}
      {items.map((i) => (
        <article key={i.id}>
          {i.tea.name} · {new Date(i.started_at).toLocaleString()}
          <button onClick={() => update('tastings/' + i.id + '/restore/')}>
            {t('ui.restore')}
          </button>
        </article>
      ))}
      <Dialog open={!!ids.length} onClose={() => confirm([])}>
        <DialogTitle>{t('ui.deletePrompt', { total: ids.length })}</DialogTitle>
        <DialogActions>
          <button onClick={() => confirm([])}>{t('ui.cancel')}</button>
          <button onClick={() => update('trash/empty/', { ids })}>{t('ui.delete')}</button>
        </DialogActions>
      </Dialog>
    </main>
  );
}
