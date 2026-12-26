import { useTranslation } from 'react-i18next';

import { Library } from '@/features/tea-collection';
import { ListingLayout } from '@/design-system';
import { useSession } from '@/features/account';

export default function Collection() {
  const { user } = useSession();
  const { t } = useTranslation();
  return user ? <Library key={user.id} /> : <ListingLayout>{t('ui.teaLogin')}</ListingLayout>;
}
