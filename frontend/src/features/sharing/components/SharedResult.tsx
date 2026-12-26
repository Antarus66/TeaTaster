import { useEffect, useState } from 'react';

import { api } from '@/shared/http';
import type { Display } from '@/shared/types/tasting';

import { PublicReview } from '@/features/sharing/components/PublicReview';

export function SharedResult({ token, language }: { token: string; language: React.ReactNode }) {
  // Undefined while loading. Null represents an unavailable or revoked result.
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

  return <PublicReview language={language} result={result} />;
}
