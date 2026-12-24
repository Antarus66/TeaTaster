import { ListingLayout, Heading, Surface } from '@/design-system';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { api } from '@/shared/http';
import { Result } from '@/design-system/organisms/Result/Result';
import { Display } from '@/domain/tasting';
import LangControls from '../../components/header/LangControls';
import { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';

export default function Shared() {
  const { query } = useRouter();
  return typeof query.token === 'string' ? (
    <Public key={query.token} token={query.token} />
  ) : null;
}

function Public({ token }: { token: string }) {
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
      request++;
      window.removeEventListener('pageshow', load);
      window.removeEventListener('focus', load);
    };
  }, [token]);
  return <PublicReview result={result} />;
}

export function PublicReview({ result }: { result?: Display | null }) {
  const { t } = useTranslation();
  return (
    <ProfileHeaderScope>
      <Surface variant="paper">
        <header className="bar">
          <Heading size="brand" className="brand">
            Tea Taster
          </Heading>
          <ProfileHeaderSlot />
          <LangControls />
        </header>
        {result ? (
          <Result result={result} />
        ) : result === null ? (
          <ListingLayout>{t('ui.unavailable')}</ListingLayout>
        ) : (
          <ListingLayout>{t('ui.loading')}</ListingLayout>
        )}
      </Surface>
    </ProfileHeaderScope>
  );
}
