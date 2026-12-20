import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { api } from '../../components/session';
import { Result, Display } from '../../components/Result';
import LangControls from '../../components/header/LangControls';

export default function Shared() {
  const { query } = useRouter();
  return typeof query.token === 'string' ? <Public key={query.token} token={query.token} /> : null;
}

function Public({ token }: { token: string }) {
  const { t } = useTranslation();
  const [result, set] = useState<Display | null>();
  useEffect(() => {
    let request = 0;
    function load() {
      const current = ++request;
      api<Display>('public/tastings/' + encodeURIComponent(token) + '/')
        .then((data) => {
          if (request === current) set(data);
        })
        .catch(() => {
          if (request === current) set(null);
        });
    }
    load();
    window.addEventListener('pageshow', load);
    window.addEventListener('focus', load);
    return () => {
      window.removeEventListener('pageshow', load);
      window.removeEventListener('focus', load);
    };
  }, [token]);
  return (
    <main className="shared">
      <LangControls />
      {result ? (
        <Result result={result} />
      ) : result === null ? (
        <p>{t('ui.unavailable')}</p>
      ) : (
        <p>{t('ui.loading')}</p>
      )}
    </main>
  );
}
