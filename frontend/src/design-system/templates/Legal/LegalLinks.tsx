import { useId, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system/elements/actions/Button';
import { Link } from '@/design-system/elements/actions/Link';
import { Dialog } from '@/design-system/portals';
import { NoticeBody } from '@/design-system/templates/Legal/NoticeBody';
import { languageFor } from '@/shared/i18n/format';
import { notice, type NoticeKind } from '@/shared/models/notices';

import styles from '@/design-system/templates/Legal/legal.module.css';

const order: readonly NoticeKind[] = ['legal', 'privacy', 'terms', 'cookies'];

type LegalLinksProps = {
  version?: string;
  locale?: string;
  termsLabel?: string;
  layout?: 'default' | 'drawer' | 'panel';
};

export function LegalLinks({ version, locale, termsLabel, layout = 'default' }: LegalLinksProps) {
  const { t, i18n } = useTranslation();
  const language = locale ?? i18n.language;
  const [reading, setReading] = useState<NoticeKind>();
  const heading = useId();
  const close = () => setReading(undefined);

  const renderLink = (kind: NoticeKind) => {
    const entry = notice(kind, language, version);
    const open = (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }

      event.preventDefault();
      setReading(kind);
    };
    const label = termsLabel ?? t('notices.' + kind, { lng: language });

    if (!entry) return <span key={kind}>{t('notices.unavailable', { lng: language })}</span>;

    return (
      <Link
        key={kind}
        href={entry.path}
        aria-haspopup="dialog"
        referrerPolicy="no-referrer"
        rel="noreferrer"
        onClick={open}
      >
        {label}
      </Link>
    );
  };
  return (
    <>
      {termsLabel ? (
        renderLink('terms')
      ) : (
        <div className={styles.links} data-layout={layout} lang={languageFor(language).lang}>
          {order.map(renderLink)}
        </div>
      )}
      <Dialog open={Boolean(reading)} onClose={close} aria-labelledby={heading} maxWidth="xs">
        <div className={styles.sheet}>
          {reading && <NoticeBody headingId={heading} entry={notice(reading, language, version)} />}
          <Button onClick={close}>{t('ui.close', { lng: language })}</Button>
        </div>
      </Dialog>
    </>
  );
}
