import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { api, useSession } from '../components/session';
import { TeaForm, Tea, Kind, Details, empty, fields } from '../components/TeaForm';

export default function Collection() {
  const { t } = useTranslation();
  const { user } = useSession();
  return user ? <Library key={user.id} /> : <main>{t('ui.teaLogin')}</main>;
}
function Library() {
  const { t } = useTranslation();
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
      <h1>{t('ui.myTeas')}</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        {id && <p>{t('ui.teaScope')}</p>}
        <TeaForm types={types} value={value} change={set} error={error} />
        <button>{id ? t('ui.updateTea') : t('ui.addTea')}</button>
        {id && (
          <button type="button" onClick={() => edit()}>
            {t('ui.cancel')}
          </button>
        )}
      </form>
      {teas.map((tea) => (
        <article key={tea.id}>
          <strong>{tea.name}</strong> · {tea.type_name} {tea.producer} {tea.year}
          <button onClick={() => edit(tea)}>{t('ui.edit')}</button>
          <button
            onClick={async () => {
              try {
                await api('teas/' + tea.id + '/', { archive: true }, 'PATCH');
                edit();
                load();
              } catch (e) {
                warn((e as Error).message);
              }
            }}
          >
            {t('ui.archive')}
          </button>
        </article>
      ))}
    </main>
  );
}
