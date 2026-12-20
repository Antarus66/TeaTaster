import { useState, useEffect } from 'react';
import { api, useSession } from '../components/session';
import { TeaForm, Tea, Kind, Details, empty, fields } from '../components/TeaForm';

export default function Collection() {
  const { user } = useSession();
  return user ? <Library key={user.id} /> : <main>Sign in to view your teas.</main>;
}
function Library() {
  const [teas, list] = useState<Tea[]>([]);
  const [types, options] = useState<Kind[]>([]);
  const [value, set] = useState<Details>(empty);
  const [id, select] = useState<number>();
  const [error, warn] = useState('');
  function load() {
    api<Kind[]>('tea-types/')
      .then(options)
      .catch((e) => warn(e.message));
    api<Tea[]>('teas/')
      .then(list)
      .catch((e) => warn(e.message));
  }
  useEffect(load, []);
  function edit(t?: Tea) {
    set(t || empty);
    select(t?.id);
    warn('');
  }
  async function save() {
    try {
      await api(id ? 'teas/' + id + '/' : 'teas/', fields(value), id ? 'PATCH' : 'POST');
      edit();
      load();
    } catch (e) {
      warn((e as Error).message);
    }
  }
  return (
    <main>
      <h1>My teas</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        {id && <p>Changes apply to every tasting, including shared results.</p>}
        <TeaForm types={types} value={value} change={set} error={error} />
        <button>{id ? 'Update tea' : 'Add tea'}</button>
        {id && (
          <button type="button" onClick={() => edit()}>
            Cancel
          </button>
        )}
      </form>
      {teas.map((t) => (
        <article key={t.id}>
          <strong>{t.name}</strong> · {t.type_name} {t.producer} {t.year}
          <button onClick={() => edit(t)}>Edit</button>
          <button
            onClick={async () => {
              try {
                await api('teas/' + t.id + '/', { archive: true }, 'PATCH');
                edit();
                load();
              } catch (e) {
                warn((e as Error).message);
              }
            }}
          >
            Archive
          </button>
        </article>
      ))}
    </main>
  );
}
