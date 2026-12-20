import { useEffect, useState } from 'react';
import { Dialog, DialogTitle, DialogActions } from '@mui/material';
import Link from 'next/link';
import { Summary } from '../components/Result';
import { api, useSession } from '../components/session';

export default function Trash() {
  const { user } = useSession();
  return user ? <Bin key={user.id} /> : <main>Sign in to review trash.</main>;
}

function Bin() {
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
      <Link href="/">History</Link>
      <h1>Trash</h1>
      {error && <p role="alert">{error}</p>}
      {items.length ? (
        <button onClick={() => confirm(items.map((i) => i.id))}>Empty trash</button>
      ) : (
        <p>Trash is empty.</p>
      )}
      {items.map((i) => (
        <article key={i.id}>
          {i.tea.name} · {new Date(i.started_at).toLocaleString()}
          <button onClick={() => update('tastings/' + i.id + '/restore/')}>Restore</button>
        </article>
      ))}
      <Dialog open={!!ids.length} onClose={() => confirm([])}>
        <DialogTitle>Permanently delete {ids.length} tastings and their shared links?</DialogTitle>
        <DialogActions>
          <button onClick={() => confirm([])}>Cancel</button>
          <button onClick={() => update('trash/empty/', { ids })}>Delete permanently</button>
        </DialogActions>
      </Dialog>
    </main>
  );
}
