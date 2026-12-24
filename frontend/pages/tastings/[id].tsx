import { ListingLayout } from '../../design-system';
import { useTranslation } from 'react-i18next';
import { useDraft } from '../../components/Drafts';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { api,sendRequest } from '@/shared/http';
import { useSession } from '../../components/session';
import type { Saved } from '../../components/Result';
import OwnerReview from '../../components/OwnerReview';

export default function Detail() {
  const { t } = useTranslation();
  const { query } = useRouter();
  const { user } = useSession();
  return user && query.id ? (
    <Private key={String(query.id) + user.id} id={Number(query.id)} />
  ) : (
    <ListingLayout>{t('ui.detailLogin')}</ListingLayout>
  );
}

function Private({ id }: { id: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { start, ready } = useDraft();
  const [result, set] = useState<Saved>();
  const [error, warn] = useState('');
  useEffect(() => {
    api<Saved>('tastings/' + id + '/')
      .then(set)
      .catch((e) => warn(e.message));
  }, [id]);
  if (!result) return <ListingLayout>{error || t('ui.loading')}</ListingLayout>;
  return (
    <OwnerReview
      result={result}
      ready={ready}
      again={() => start(result.tea.id)}
      update={async (body) => set(await api<Saved>('tastings/' + id + '/', body, 'PATCH'))}
      trash={async () => {
        await sendRequest('tastings/' + id + '/trash/', {});
        await router.push('/');
      }}
    />
  );
}
