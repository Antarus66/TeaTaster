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
        <h1>{user ? 'Tasting history' : 'Tea Taster'}</h1>
        {draft && <button onClick={resume}>Resume</button>}
        <button disabled={!ready} onClick={() => start()}>
          {t('degustation.start-degustation')}
        </button>
      </section>
      {user && <Link href="/trash">Trash</Link>}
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
  const { i18n } = useTranslation();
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
            Tea name
            <input name="name" />
          </label>
          <label>
            Producer
            <input name="producer" />
          </label>
          <label>
            Type
            <select name="type">
              <option value="">All types</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Aroma
            <select name="aroma">
              <option value="">All aromas</option>
              {data?.aromas.map((a) => (
                <option key={a.id} value={a.id}>
                  {i18n.language === 'ua' ? a.ua : a.en}
                </option>
              ))}
            </select>
          </label>
          <label>
            From
            <input type="date" name="start" />
          </label>
          <label>
            Through
            <input type="date" name="end" />
          </label>
          <label>
            Rating
            <select name="rating">
              <option value="">All ratings</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <button>Filter</button>
        <button
          type="reset"
          onClick={() => {
            apply('');
            go(1);
          }}
        >
          Clear filters
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {data?.total === 0 && <p>No tastings found.</p>}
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
            Previous
          </button>
          {page}
          <button disabled={page * 20 >= data.total} onClick={() => go(page + 1)}>
            Next
          </button>
        </>
      )}
    </>
  );
}
