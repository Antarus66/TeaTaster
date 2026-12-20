import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import Popover from '@mui/material/Popover';
import { api } from './session';
import { Kind } from './TeaForm';
import { Summary } from './Result';
type Choice = { id: string; en: string; ua: string };
type TimelineData = {
  total: number;
  aromas: Choice[];
  results: (Summary & { choices: (Choice & { color: string })[] })[];
};
const criteria = {
  name: 'teaName',
  producer: 'producer',
  type: 'type',
  aroma: 'aroma',
  start: 'from',
  end: 'through',
  rating: 'rating',
};
type Key = keyof typeof criteria;
type Filters = Partial<Record<Key, string>>;
export default function Timeline() {
  const { t, i18n } = useTranslation();
  const [query, apply] = useState<Filters>({}),
    [page, go] = useState(1),
    [types, list] = useState<Kind[]>([]),
    [data, set] = useState<TimelineData>(),
    [error, warn] = useState(false);
  const [anchor, open] = useState<HTMLElement | null>(null),
    [key, choose] = useState<Key>('name'),
    [value, edit] = useState('');
  const lang = i18n.language === 'ua' ? 'ua' : 'en';
  const format = new Intl.DateTimeFormat(lang === 'ua' ? 'uk-UA' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      ...query,
      page: String(page),
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
    Promise.all([api<TimelineData>('tastings/?' + params), api<Kind[]>('tea-types/')])
      .then(([rows, kinds]) => {
        if (active) {
          set(rows);
          list(kinds);
          warn(false);
        }
      })
      .catch(() => {
        if (active) warn(true);
      });
    return () => {
      active = false;
    };
  }, [page, query]);
  const options: Partial<Record<Key, [string, string][]>> = {
    type: types.map((o) => [String(o.id), o.name]),
    rating: [1, 2, 3, 4, 5].map((n) => [String(n), String(n)]),
    aroma: data?.aromas.map((a) => [a.id, a[lang]]) || [],
  };
  const label = (k: Key) => t('ui.' + criteria[k]);
  const date = (k: Key) => k === 'start' || k === 'end';
  const keys = Object.keys(query) as Key[];
  function select(k: Key) {
    choose(k);
    edit(query[k] || '');
  }
  function update(q: Filters) {
    open(null);
    apply(q);
    go(1);
  }
  return (
    <>
      <div className="filters">
        <button
          className="btn"
          onClick={(e) => {
            select('name');
            open(e.currentTarget);
          }}
        >
          {t('ui.filters')}
        </button>
        <div>
          {keys.map((k) => (
            <span className="pill" key={k}>
              {label(k)} ·{' '}
              {date(k)
                ? format.format(new Date(query[k] + 'T12:00'))
                : options[k]?.find(([id]) => id === query[k])?.[1] || query[k]}
              <button
                aria-label={t('ui.remove', { label: label(k) })}
                onClick={() => {
                  const q = { ...query };
                  delete q[k];
                  update(q);
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        {!!keys.length && (
          <button className="quiet" onClick={() => update({})}>
            {t('ui.clearAll')}
          </button>
        )}
      </div>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => open(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <form
          className="filterForm"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) update({ ...query, [key]: value.trim() });
          }}
        >
          <label>
            {t('ui.criterion')}
            <select value={key} onChange={(e) => select(e.target.value as Key)}>
              {(Object.keys(criteria) as Key[]).map((k) => (
                <option key={k} value={k}>
                  {label(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {label(key)}
            {options[key] ? (
              <select required value={value} onChange={(e) => edit(e.target.value)}>
                <option value="">—</option>
                {options[key].map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                required
                type={date(key) ? 'date' : 'text'}
                value={value}
                onChange={(e) => edit(e.target.value)}
              />
            )}
          </label>
          <div className="actions">
            <button className="btn primary">{t('ui.applyFilter')}</button>
            <button type="button" className="btn" onClick={() => open(null)}>
              {t('ui.cancel')}
            </button>
          </div>
        </form>
      </Popover>
      {error ? (
        <p role="alert">{t('ui.fetchError')}</p>
      ) : data?.total === 0 ? (
        <p>{t(keys.length ? 'ui.noResults' : 'degustation.no-degustations')}</p>
      ) : (
        data?.results.map((r) => (
          <article key={r.id} className="record">
            <div>
              <Link href={'/tastings/' + r.id}>{r.tea.name}</Link>
              <time>{format.format(new Date(r.started_at))}</time>
            </div>
            <div>
              <span>{[r.tea.type_name, r.tea.producer].filter(Boolean).join(' · ')}</span>
              {r.rating && (
                <span role="img" aria-label={t('ui.rating') + ' ' + r.rating}>
                  {'★'.repeat(r.rating)}
                </span>
              )}
            </div>
            <section className="chips">
              {r.choices.map((c) => (
                <span className="pill" key={c.id} style={{ backgroundColor: c.color }}>
                  {c[lang]}
                </span>
              ))}
            </section>
          </article>
        ))
      )}
      {data && data.total > 20 && (
        <div className="actions">
          <button className="btn" disabled={page === 1} onClick={() => go(page - 1)}>
            {t('ui.previous')}
          </button>
          {page}
          <button className="btn" disabled={page * 20 >= data.total} onClick={() => go(page + 1)}>
            {t('ui.next')}
          </button>
        </div>
      )}
    </>
  );
}
