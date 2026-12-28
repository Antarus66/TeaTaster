import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system/elements/actions/Button';
import { IconButton } from '@/design-system/elements/actions/IconButton';
import { LegalLinks } from '@/design-system/templates/Legal/LegalLinks';

import styles from '@/design-system/templates/TermsNotice/TermsNotice.module.css';

type TermsNoticeProps =
  | { status: 'unavailable'; onRetry: () => void }
  | { status: 'ready' | 'saving' | 'failed'; version: string; onDismiss: () => void };

export function TermsNotice(props: TermsNoticeProps) {
  const { t } = useTranslation();
  const slot = useRef<HTMLDivElement>(null);

  // The tasting surface has a bounded viewport. Reserve the actual wrapped
  // height only when the notification occupies its own row.
  useLayoutEffect(() => {
    const row = slot.current;
    const surface = row?.parentElement;

    if (!row || !surface?.hasAttribute('data-paper') || typeof ResizeObserver === 'undefined') {
      return;
    }

    const measure = () => surface.style.setProperty('--notice-height', row.offsetHeight + 'px');
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(row);
    return () => {
      observer.disconnect();
      surface.style.removeProperty('--notice-height');
    };
  }, []);

  const unavailable = props.status === 'unavailable';
  const retry = unavailable || props.status === 'failed';
  return (
    <div className={styles.slot} ref={slot}>
      <div className={styles.note} role="status">
        {unavailable ? (
          <span>{t('registration.unavailable')}</span>
        ) : (
          <div>
            <strong>{t('registration.updated')}</strong>
            {t(retry ? 'registration.dismissFailed' : 'registration.noAction')}{' '}
            <LegalLinks version={props.version} termsLabel={t('registration.readTerms')} />
          </div>
        )}
        {retry ? (
          <Button onClick={unavailable ? props.onRetry : props.onDismiss}>{t('ui.retry')}</Button>
        ) : (
          <IconButton
            glyph="X"
            aria-label={t('registration.dismiss')}
            busy={props.status === 'saving'}
            onClick={props.onDismiss}
          />
        )}
      </div>
    </div>
  );
}
