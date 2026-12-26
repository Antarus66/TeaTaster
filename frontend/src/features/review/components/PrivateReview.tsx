import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { ListingLayout } from '@/design-system';
import type { parameters } from '@/shared/models/tasting';
import type { Saved } from '@/shared/types/tasting';

import { savedTasting } from '@/features/review/models/savedTasting';
import OwnerReview, { type PrivacyControl } from '@/features/review/components/OwnerReview';
import { correctTasting, readTasting, trashTasting } from '@/features/review/services/tastings';

type PrivateReviewProps = {
  id: number;
  ready: boolean;
  start: (tea: number) => void;
  Privacy: PrivacyControl;
};

export function PrivateReview({ id, ready, start, Privacy }: PrivateReviewProps) {
  const { t } = useTranslation();
  const router = useRouter();

  const [result, setResult] = useState<Saved>();
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    readTasting(id)
      .then((data) => {
        if (current) setResult(savedTasting(data));
      })
      .catch((e: unknown) => {
        if (current) setError(e instanceof Error ? e.message : String(e));
      });

    return () => {
      current = false;
    };
  }, [id]);

  if (!result) return <ListingLayout>{error || t('ui.loading')}</ListingLayout>;

  const repeatTasting = () => start(result.tea.id);

  const updateTasting = async (body: ReturnType<typeof parameters>) =>
    setResult(savedTasting(await correctTasting(id, body)));

  const removeTasting = async () => {
    await trashTasting(id);
    await router.push('/');
  };

  return (
    <OwnerReview
      Privacy={Privacy}
      result={result}
      ready={ready}
      again={repeatTasting}
      update={updateTasting}
      trash={removeTasting}
    />
  );
}
