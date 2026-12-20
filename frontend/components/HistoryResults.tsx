import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import type { TimelineData } from './Timeline';
export default function HistoryResults({
  data,
  error,
  filtered,
  pending,
}: {
  data?: TimelineData;
  error: boolean;
  filtered: boolean;
  pending: boolean;
  clear: () => void;
  start: () => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === 'ua' ? 'ua' : 'en';
  const format = new Intl.DateTimeFormat(lang === 'ua' ? 'uk-UA' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return (
    <>
      {' '}
      {pending ? (
        <p role="status">{t('ui.loading')}</p>
      ) : error ? (
        <p role="alert">{t('ui.fetchError')}</p>
      ) : data?.total === 0 ? (
        <p>{t(filtered ? 'ui.noResults' : 'degustation.no-degustations')}</p>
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
    </>
  );
}
