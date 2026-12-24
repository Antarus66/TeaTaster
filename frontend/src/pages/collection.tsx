import { Library } from '@/features/tea-collection';
import { ListingLayout } from '@/design-system';
import { useTranslation } from 'react-i18next';
import { useSession } from '@/features/account';
export default function Collection() {
  const { user } = useSession(),
    { t } = useTranslation();
  return user ? <Library key={user.id} /> : <ListingLayout>{t('ui.teaLogin')}</ListingLayout>;
}
