import { useTranslation } from 'react-i18next';

import { Text } from '@/design-system/elements/content/Text';
import { LegalLinks } from '@/design-system/templates/Legal/LegalLinks';
import { publicIdentity } from '@/shared/constants';

import styles from '@/design-system/templates/Legal/legal.module.css';

type LegalFooterProps = {
  shared?: boolean;
  locale?: string;
  attributionOnly?: boolean;
};

export function LegalFooter({ shared = false, locale, attributionOnly = false }: LegalFooterProps) {
  const { t } = useTranslation();
  return (
    <footer className={attributionOnly ? styles.credit : styles.footer}>
      {shared && <Text>{t('notices.share', { lng: locale })}</Text>}
      {!attributionOnly && <LegalLinks locale={locale} />}
      <Text tone="muted">
        © 2022–2026 {publicIdentity.rightsHolder}. {t('notices.rights', { lng: locale })}
      </Text>
    </footer>
  );
}
