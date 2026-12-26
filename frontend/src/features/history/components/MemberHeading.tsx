import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';

import styles from '@/features/history/components/history.module.css';
import listingStyles from '@/design-system/styles/layout/listing.module.css';

export default function MemberHeading({
  resume,
  start,
  ready,
}: {
  resume?: () => void;
  start: () => void;
  ready: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className={`title ${listingStyles.title} ${styles.header}`}>
      <h1>{t('ui.tastings')}</h1>
      <div className={`actions ${listingStyles.actions}`}>
        {resume && (
          <Button className="btn" onClick={resume}>
            {t('ui.resume')}
          </Button>
        )}
        <Button variant="primary" disabled={!ready} className="btn primary" onClick={start}>
          <span className={styles.full}>{t('degustation.start-degustation')}</span>
          <span className={styles.compact}>{t('ui.shortStart')}</span>
        </Button>
      </div>
    </div>
  );
}
