import Head from 'next/head';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';

import { LanguagePicker, LegalFooter, Link, NoticeBody, Surface } from '@/design-system';
import { languageFor, options, type Language } from '@/shared/i18n/format';
import { notice, type NoticeKind } from '@/shared/models/notices';
import styles from '@/features/shell/components/Notices/page.module.css';

export function NoticePage({ kind }: { kind: NoticeKind }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { lang, version } = router.query;
  const selected =
    lang === undefined
      ? languageFor(i18n.language)
      : options.find((option) => option.lang === lang);
  const language = selected ?? languageFor(i18n.language);
  const entry =
    selected && !Array.isArray(version) ? notice(kind, selected.key, version) : undefined;

  const select = (key: Language) => {
    const query = { lang: languageFor(key).lang, ...(typeof version === 'string' && { version }) };
    void router.replace({ pathname: '/' + kind, query });
  };
  const title = entry?.text.split('\n')[0] ?? t('notices.unavailable', { lng: language.key });

  return (
    <Surface variant="paper" lang={language.lang}>
      <Head>
        <title>{title}</title>
      </Head>
      <main className={styles.page}>
        <header>
          <Link href="/" rel="noreferrer" referrerPolicy="no-referrer">
            {t('notices.home', { lng: language.key })}
          </Link>
          <LanguagePicker
            options={options}
            value={language.key}
            label={t('navbar.change-language', { lng: language.key })}
            onSelect={select}
          />
        </header>
        <NoticeBody entry={entry} />
      </main>
      <LegalFooter locale={language.key} />
    </Surface>
  );
}
