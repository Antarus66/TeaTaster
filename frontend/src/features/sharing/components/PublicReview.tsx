import { useTranslation } from 'react-i18next';

import { Heading, ListingLayout, Surface } from '@/design-system';
import { Result } from '@/design-system/organisms/Result/Result';
import type { Display } from '@/domain/tasting';
import { ProfileHeaderScope, ProfileHeaderSlot } from '@/design-system/profile/header';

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
        <header className="bar">
          <Heading size="brand" className="brand">
            Tea Taster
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
      </Surface>
    </ProfileHeaderScope>
  );
}
