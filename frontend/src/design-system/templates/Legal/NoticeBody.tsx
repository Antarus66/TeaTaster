import { useTranslation } from 'react-i18next';

import { Heading } from '@/design-system/elements/content/Heading';
import { Text } from '@/design-system/elements/content/Text';
import { languageFor } from '@/shared/i18n/format';
import type { Notice } from '@/shared/models/notices';
import styles from '@/design-system/templates/Legal/legal.module.css';

export function NoticeBody({ entry, headingId }: { entry?: Notice; headingId?: string }) {
  const { t } = useTranslation();

  if (!entry) {
    return (
      <p role="alert" id={headingId}>
        {t('notices.unavailable')}
      </p>
    );
  }

  const [title, ...paragraphs] = entry.text.split('\n\n');
  // The notice builder checks the final privacy paragraph for a deletion contact.
  const deletionTarget = entry.kind === 'privacy' && !headingId ? paragraphs.length - 1 : -1;
  const renderParagraph = (paragraph: string, index: number) => (
    <p key={paragraph} id={index === deletionTarget ? 'data-deletion' : undefined}>
      {paragraph}
    </p>
  );
  const language = languageFor(entry.locale);
  const date = new Intl.DateTimeFormat(language.locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(entry.effectiveAt));

  return (
    <article lang={entry.language} className={styles.document} tabIndex={headingId ? 0 : undefined}>
      <Heading id={headingId} size={headingId ? 'card' : 'page'} level={headingId ? 2 : 1}>
        {title}
      </Heading>
      <Text tone="muted">
        {entry.preview && <>{t('notices.preview', { lng: entry.locale })} · </>}v{entry.version} ·{' '}
        <time dateTime={entry.effectiveAt}>{date}</time> · {language.name}
      </Text>
      {paragraphs.map(renderParagraph)}
    </article>
  );
}
