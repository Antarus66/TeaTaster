import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useDraft } from '../components/Drafts';
import { api, useSession } from '../components/session';
import { Kind } from '../components/TeaForm';
import { Summary } from '../components/Result';

export default function Home() {
  const { user } = useSession();
  const { start, resume, ready, draft } = useDraft();
  const { t } = useTranslation();
  return (
    <main>
      <section className="welcome">
        <h1>{user ? t('ui.tastings') : 'Tea Taster'}</h1>
        {draft && <button onClick={resume}>{t('ui.resume')}</button>}
        <button disabled={!ready} onClick={() => start()}>
          {t('degustation.start-degustation')}
        </button>
      </section>
      {user && <Link href="/trash">{t('ui.trash')}</Link>}
      {user && <Timeline key={user.id} />}
    </main>
  );
}

type TimelineData = {
  total: number;
  results: Summary[];
  aromas: { id: string; en: string; ua: string }[];
};
function Timeline() {
  const [query, apply] = useState('');
  const [page, go] = useState(1);
  const [types, list] = useState<Kind[]>([]);
  const [data, set] = useState<TimelineData>();
  const [error, warn] = useState('');
  const { t, i18n } = useTranslation();
  useEffect(() => {
    api<Kind[]>('tea-types/')
      .then(list)
      .catch((e) => warn(e.message));
  }, []);
  useEffect(() => {
    let current = true;
    api<TimelineData>('tastings/?page=' + page + '&' + query)
      .then((v) => {
        if (current) {
          set(v);
          warn('');
        }
      })
      .catch((e) => {
        if (current) warn(e.message);
      });
    return () => {
      current = false;
    };
  }, [page, query]);
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const params = new URLSearchParams();
          new FormData(e.currentTarget).forEach((value, k) => {
            if (value) params.set(k, String(value));
          });
          params.set('zone', Intl.DateTimeFormat().resolvedOptions().timeZone);
          apply(params.toString());
          go(1);
        }}
      >
        <div className="fields">
          <label>
            {t('ui.teaName')}
            <input name="name" />
          </label>
          <label>
            {t('ui.producer')}
            <input name="producer" />
          </label>
          <label>
            {t('ui.type')}
            <select name="type">
              <option value="">{t('ui.allTypes')}</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('ui.aroma')}
            <select name="aroma">
              <option value="">{t('ui.allAromas')}</option>
              {data?.aromas.map((a) => (
                <option key={a.id} value={a.id}>
                  {i18n.language === 'ua' ? a.ua : a.en}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('ui.from')}
            <input type="date" name="start" />
          </label>
          <label>
            {t('ui.through')}
            <input type="date" name="end" />
          </label>
          <label>
            {t('ui.rating')}
            <select name="rating">
              <option value="">{t('ui.allRatings')}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <button>{t('ui.filter')}</button>
        <button
          type="reset"
          onClick={() => {
            apply('');
            go(1);
          }}
        >
          {t('ui.clear')}
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {data?.total === 0 && <p>{t('ui.noResults')}</p>}
      {data?.results.map((r) => (
        <article key={r.id}>
          <Link href={'/tastings/' + r.id}>{r.tea.name}</Link>{' '}
          {new Date(r.started_at).toLocaleString()} · {r.tea.type_name} {r.tea.producer}{' '}
          {'★'.repeat(r.rating || 0)}
        </article>
      ))}
      {data && data.total > 20 && (
        <>
          <button disabled={page === 1} onClick={() => go(page - 1)}>
            {t('ui.previous')}
          </button>
          {page}
          <button disabled={page * 20 >= data.total} onClick={() => go(page + 1)}>
            {t('ui.next')}
          </button>
        </>
      )}
    </>
  );
}
