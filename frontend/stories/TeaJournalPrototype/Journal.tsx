import { publicIdentity } from '@/shared/constants';
import { useRef, useState, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import * as D from '@/design-system';
import { languageFor, options, type Language } from '@/shared/i18n/format';
import { Seal, Artwork } from '@stories/DesignStudyPrototype/Artwork';
import { useExample } from '@stories/DesignStudyPrototype/fixture';
import { labels, scenes, folio, type Edition } from '@stories/TeaJournalPrototype/copy';
import { Foundations, Controls } from '@stories/TeaJournalPrototype/pages/Elements';
import { Tasting, Infusions } from '@stories/TeaJournalPrototype/pages/Tasting';
import { Collection, History } from '@stories/TeaJournalPrototype/pages/Library';
import { Profile } from '@stories/TeaJournalPrototype/pages/Profile';
import { Overlays } from '@stories/TeaJournalPrototype/pages/Overlays';
import s from '@stories/TeaJournalPrototype/journal.module.css';

const pages = [Foundations, Controls, Tasting, Infusions, Collection, History, Profile, Overlays];
const styles: Edition[] = ['original', 'botanical', 'wash'];
type Start = { chapter: number; edition: Edition };

function Page({ chapter, edition }: Start) {
  const example = useExample('A');
  const { lang, words } = example;
  const Content = pages[chapter];
  const copy = labels[lang];
  const title = chapter === 2 ? words.tea : copy.chapters[chapter];
  return (
    <div className={s.page} data-page={chapter}>
      <div className={s.mast}>
        <div className={s.title}>
          <span className={s.eyebrow}>
            {words.directions.A} <i /> {folio(chapter)} / 08
          </span>
          <D.Heading level={1} size="display">
            {title}
          </D.Heading>
        </div>
        {edition === 'botanical' && (
          <div className={s.sprig}>
            <Artwork direction="A" />
          </div>
        )}
        {edition === 'wash' && <D.Landscape scene={scenes[chapter]} />}
      </div>
      <Content example={example} edition={edition} />
    </div>
  );
}

export function Journal({ chapter, edition }: Start) {
  const { t, i18n } = useTranslation();
  const lang = languageFor(i18n.language).key;
  const copy = labels[lang];
  const [style, setStyle] = useState(edition);
  const [page, setPage] = useState(chapter);
  const [revision, setRevision] = useState(0);
  const frame = useRef<HTMLDivElement>(null);

  function navigate(number: number) {
    setPage((number + pages.length) % pages.length);
    frame.current?.scrollTo(0, 0);
  }
  const select = (event: ChangeEvent<HTMLSelectElement>) => navigate(Number(event.target.value));
  const previous = () => navigate(page - 1);
  const next = () => navigate(page + 1);
  const reset = () => setRevision(revision + 1);
  const translate = (language: Language) => {
    void i18n.changeLanguage(language);
  };
  const choices = copy.chapters.map((title, i) => (
    <option key={i} value={i}>
      {folio(i)} · {title}
    </option>
  ));
  const variants = styles.map((item, i) => {
    const change = () => setStyle(item);
    return (
      <D.Button key={item} variant="quiet" aria-pressed={item === style} onClick={change}>
        {copy.style[i]}
      </D.Button>
    );
  });
  return (
    <div className={s.book} lang={lang === 'ua' ? 'uk' : lang} data-edition={style} ref={frame}>
      <header className={s.bar}>
        <div className={s.brand}>
          <Seal />
          <span>{publicIdentity.displayName}</span>
        </div>
        <div className={s.nav}>
          <D.Button variant="icon" aria-label={t('ui.previous')} onClick={previous}>
            ←
          </D.Button>
          <D.Select aria-label={copy.brand} value={page} onChange={select}>
            {choices}
          </D.Select>
          <D.Button variant="icon" aria-label={t('ui.next')} onClick={next}>
            →
          </D.Button>
        </div>
        <div className={s.editions} role="group" aria-label={t('profile.view')}>
          {variants}
        </div>
        <div className={s.tools}>
          <D.Button variant="icon" aria-label={copy.reset} title={copy.reset} onClick={reset}>
            ↺
          </D.Button>
          <D.LanguagePicker
            label={t('navbar.change-language')}
            options={options}
            value={lang}
            onSelect={translate}
          />
        </div>
      </header>
      <Page key={page + '-' + revision + lang} chapter={page} edition={style} />
    </div>
  );
}
