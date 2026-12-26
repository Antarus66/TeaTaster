import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/router';

import { ListingLayout } from '@/design-system';
import { useDraft } from '@/features/tasting';
import { useSession } from '@/features/account';
import { PrivateReview } from '@/features/review';
import { Privacy } from '@/features/shell';

export default function Detail() {
  const { t } = useTranslation();
  const { query } = useRouter();
  const { user } = useSession();
  const { start, ready } = useDraft();

  return user && query.id ? (
    <PrivateReview
      Privacy={Privacy}
      start={start}
      ready={ready}
      key={String(query.id) + user.id}
      id={Number(query.id)}
    />
  ) : (
    <ListingLayout>{t('ui.detailLogin')}</ListingLayout>
  );
}
