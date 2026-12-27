import { useTranslation } from 'react-i18next';

import { Text } from '@/design-system/elements/content/Text';
import { LegalLinks } from '@/design-system/templates/Legal/LegalLinks';
import { publicIdentity } from '@/shared/constants';

import styles from '@/design-system/templates/Legal/legal.module.css';

export function LegalFooter({ shared = false, locale }: { shared?: boolean; locale?: string }) {
  const { t } = useTranslation();
  return (
    <footer className={styles.footer}>
      {shared && <Text>{t('notices.share', { lng: locale })}</Text>}
      <LegalLinks locale={locale} />
      <Text tone="muted">
        © 2022–2026 {publicIdentity.rightsHolder}. {t('notices.rights', { lng: locale })}
      </Text>
    </footer>
  );
}
