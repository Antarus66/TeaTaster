import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import { ListingLayout } from '@/design-system';
import type { parameters, Saved } from '@/domain/tasting';

import OwnerReview, { type PrivacyControl } from '@/features/review/components/OwnerReview';
import { correctTasting, readTasting, trashTasting } from '@/features/review/services/tastings';

export function PrivateReview({
  id,
  ready,
  start,
  Privacy,
}: {
  id: number;
  ready: boolean;
  start: (tea: number) => void;
  Privacy: PrivacyControl;
}) {
  const { t } = useTranslation();
  const router = useRouter();

  const [result, set] = useState<Saved>();
  const [error, warn] = useState('');

  useEffect(() => {
    let current = true;
    readTasting(id)
      .then((data) => {
        if (current) set(data);
      })
      .catch((e: unknown) => {
        if (current) warn(e instanceof Error ? e.message : String(e));
      });

    return () => {
      current = false;
    };
  }, [id]);

  if (!result) return <ListingLayout>{error || t('ui.loading')}</ListingLayout>;

  const repeatTasting = () => start(result.tea.id);

  const updateTasting = async (body: ReturnType<typeof parameters>) =>
    set(await correctTasting(id, body));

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
