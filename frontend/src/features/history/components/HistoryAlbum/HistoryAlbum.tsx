import { useTranslation } from 'react-i18next';
import Link from 'next/link';

import { ChipList, FlavorChip, Heading, Rating, RecordCard } from '@/design-system';
import { ProfilePreview, wheelName } from '@/design-system/organisms/ProfilePreview/ProfilePreview';
import { countLabel, localizedLabel, tastingDate } from '@/shared/i18n/format';
import type { TimelineData } from '@/features/history/types/history.types';
import { useMasonry } from '@/features/history/components/HistoryAlbum/useMasonry';
import s from '@/features/history/components/HistoryAlbum/HistoryAlbum.module.css';

type Entry = TimelineData['results'][number];

function TeaHeading({ entry }: { entry: Entry }) {
  const { t, i18n } = useTranslation();
  const { tea, started_at, rating } = entry;

  return (
    <header>
      <div className={s.line}>
        <time dateTime={started_at}>{tastingDate(started_at, i18n.language)}</time>
        {rating != null && <Rating label={t('ui.rating')} readOnly value={rating} />}
      </div>
      <Heading size="card" level={2} className={s.name}>
        <Link prefetch={false} href={'/tastings/' + entry.id} className={s.review}>
          {tea.name}
        </Link>
      </Heading>
      <div className={s.details}>{[tea.type_name, tea.producer].filter(Boolean).join(' · ')}</div>
    </header>
  );
}

function Card({ entry }: { entry: Entry }) {
  const { t, i18n } = useTranslation();
  const { wheel, tea, profile } = entry;
  const chips = entry.choices.map((choice) => (
    <FlavorChip
      key={choice.id}
      variant="history"
      label={localizedLabel(choice, i18n.language)}
      color={choice.color}
      className="pill"
    />
  ));
  return (
    <RecordCard className={`record ${s.square}`} data-publication={entry.wheel.id}>
      <TeaHeading entry={entry} />
      <div className={s.spread}>
        <div className={s.print}>
          <ProfilePreview
            title={tea.name}
            data={profile}
            edition={wheel.edition}
            revision={wheel.revision}
          />
        </div>
        <ChipList className={`chips ${s.aromas}`}>{chips}</ChipList>
      </div>
      <footer className={s.edition}>
        <span>{wheelName(entry.wheel.edition, t)}</span>
        {entry.tracking && (
          <span>{countLabel(entry.profile.groups.length, i18n.language, 'infusionCount')}</span>
        )}
      </footer>
    </RecordCard>
  );
}

export function HistoryAlbum({ results }: Pick<TimelineData, 'results'>) {
  const grid = useMasonry(results);
  const cards = results.map((entry) => <Card key={entry.id} entry={entry} />);
  return (
    <div className={s.container}>
      <div ref={grid} className={s.album}>
        {cards}
      </div>
    </div>
  );
}
