import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { ListingLayout } from '@/design-system';
import type { parameters } from '@/shared/models/tasting';
import OwnerReview, { type PrivacyControl } from '@/features/review/components/OwnerReview';
import { readReview, type Review } from '@/features/review/services/tastings';

type PrivateReviewProps = {
  id: number;
  ready: boolean;
  start: (tea: number) => void;
  Privacy: PrivacyControl;
};

export function PrivateReview({ id, ready, start, Privacy }: PrivateReviewProps) {
  const { t } = useTranslation();
  const router = useRouter();

  const [review, setReview] = useState<Review>();
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    readReview(id)
      .then((data) => {
        if (current) setReview(data);
      })
      .catch((e: unknown) => {
        if (current) setError(e instanceof Error ? e.message : String(e));
      });

    return () => {
      current = false;
    };
  }, [id]);

  if (!review) return <ListingLayout>{error || t('ui.loading')}</ListingLayout>;

  const { result } = review;
  const repeatTasting = () => start(result.tea.id);

  const updateTasting = async (body: ReturnType<typeof parameters>) =>
    setReview(await review.correct(body));

  const removeTasting = async () => {
    await review.trash();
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
