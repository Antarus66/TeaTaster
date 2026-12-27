import { publicIdentity } from '@/shared/constants';
import { useTranslation } from 'react-i18next';

import { Heading, LegalFooter, ListingLayout, Surface } from '@/design-system';
import { Result } from '@/design-system/organisms/Result/Result';
import type { Display } from '@/shared/types/tasting';
import { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';

import navigationStyles from '@/design-system/styles/layout/navigation.module.css';

export function PublicReview({
  result,
  language,
}: {
  language: React.ReactNode;
  result?: Display | null;
}) {
  const { t } = useTranslation();

  return (
    <ProfileHeaderScope>
      <Surface variant="paper">
        <header className={`bar ${navigationStyles.bar}`}>
          <Heading size="brand" className={`brand ${navigationStyles.brand}`}>
            {publicIdentity.displayName}
          </Heading>
          <ProfileHeaderSlot />
          {language}
        </header>
        {result ? (
          <Result result={result} />
        ) : result === null ? (
          <ListingLayout>{t('ui.unavailable')}</ListingLayout>
        ) : (
          <ListingLayout>{t('ui.loading')}</ListingLayout>
        )}
        <LegalFooter shared />
      </Surface>
    </ProfileHeaderScope>
  );
}
