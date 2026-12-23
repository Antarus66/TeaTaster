import { useState, useMemo, type ReactNode, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReviewWheel from './ReviewWheel';
import ProfileWorkspace from './profile/workspace';
import ProfileScene from './profile/scene';
import ProfilePanel from './profile/panel';
import { reviewProfile } from '../models/profile/review';
import { Wheel } from '../models/aroma/RawAromaTree';
import { Metrics } from './Metadata';
import { Tea } from './TeaForm';

type Group = Metrics & {
  number?: number;
  picks: string[];
  intensities?: Record<string, Intensity>;
};
export type Summary = {
  id: number;
  tea: Tea;
  started_at: string;
  rating: number | null;
  tracking: boolean;
};
export type Saved = Summary & {
  groups: Group[];
  notes?: string;
  wheel: Wheel;
  saved_at: string;
};
export type Display = Omit<Saved, 'id' | 'saved_at' | 'tea' | 'wheel'> & {
  wheel: Omit<Wheel, 'id'>;
  tea: Pick<Tea, 'name' | 'producer' | 'year' | 'type_name'>;
};

import {
  ActionRow,
  ReviewRow,
  ReadingLine,
  ScrollPanel,
  ScrollTray,
  ScrollSummary,
  Landscape,
  FlavorChip,
  ChipList,
  type Intensity,
  Heading,
  Rating,
  Text,
} from '../design-system';
import { tastingDate } from '../i18n/format';
import { intensityLabel } from '../i18n/intensity';
import { projectReview, selectReview } from '../models/review';
import styles from './Review.module.css';

import phoneStyles from './Phone.module.css';
import { phoneWheel } from '../models/phone';

function useReviewSize() {
  const [size, set] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const view = window.visualViewport;
    const resize = () =>
      set({
        width: window.innerWidth,
        height: view?.scale === 1 ? view.height : window.innerHeight,
      });
    resize();
    window.addEventListener('resize', resize);
    view?.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      view?.removeEventListener('resize', resize);
    };
  }, []);
  return size;
}

export function Result({
  result,
  actions,
  primary,
}: {
  result: Display & { id?: number };
  actions?: ReactNode;
  primary?: ReactNode;
}) {
  const { width, height } = useReviewSize();
  const phone = width > 0 && width <= 570;
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const [number, choose] = useState(0);
  const [expanded, toggle] = useState(false);

  const model = useMemo(
    () => projectReview(result, language, (key) => t(key)),
    [result, language, t],
  );
  const profile = useMemo(
    () => reviewProfile(model, result.tracking),
    [model, result.tracking],
  );
  const { active, selected } = selectReview(model, number);
  const { groups, choices, facts } = model;
  const infusion = (number: number) => t('ui.infusion', { number });
  const chips = (picks: string[], strengths?: Group['intensities']) => (
    <ChipList inline className={styles.chips}>
      {picks.map((id) => {
        const item = choices.get(id);
        return (
          item && (
            <FlavorChip
              key={id}
              variant="review"
              label={item.label}
              color={item.color}
              intensity={intensityLabel(t, strengths?.[id])}
            />
          )
        );
      })}
    </ChipList>
  );
  const footer =
    actions || (!phone && primary) ? (
      <footer className={styles.stack}>
        {actions}
        {!phone && primary}
      </footer>
    ) : undefined;
  const details = (
    <ScrollPanel
      title={t('ui.details')}
      compact={phone}
      hideTitle={phone}
      className="panel details"
      decoration={!phone && <Landscape scene="hills" />}
      footer={footer}
    >
      <div className={styles.info}>
        <div>
          <Heading level={1} size="card">
            {result.tea.name}
          </Heading>
          {facts && (
            <div>
              <Text tone="muted">{facts}</Text>
            </div>
          )}
          <time dateTime={result.started_at}>
            <Text tone="caption">{tastingDate(result.started_at, language, true)}</Text>
          </time>
        </div>
        {!!result.rating && (
          <ActionRow>
            <Text tone="caption">{t('ui.rating')}</Text>
            <Rating spaced readOnly value={result.rating} label={t('ui.rating')} />
          </ActionRow>
        )}
        {result.notes && (
          <div>
            <Text tone="caption">{t('ui.notes')}</Text>
            <div className={styles.notes}>{result.notes}</div>
          </div>
        )}
      </div>
    </ScrollPanel>
  );
  const cards = (
    <ScrollPanel
      title={t('ui.selections')}
      compact={phone}
      hideTitle={phone}
      className={`panel picks ${phoneStyles.picks}`}
    >
      <ScrollTray
        className="tray"
        role="region"
        aria-label={t('ui.selections')}
        tabIndex={0}
        decoration={!phone && <Landscape scene="valley" />}
      >
        {result.tracking ? (
          <div role="group" aria-label={t('ui.filterInfusions')} className={styles.stack}>
            <ReviewRow
              centered
              label={t('ui.allInfusions')}
              active={!active}
              onSelect={() => choose(0)}
            />
            {groups.map(
              ({ number, picks, fields, intensities }) =>
                number !== undefined && (
                  <ReviewRow
                    centered
                    key={number}
                    label={infusion(number)}
                    active={active === number}
                    onSelect={() => choose(number)}
                  >
                    {chips(picks, intensities)}
                    <ReadingLine fields={fields} />
                  </ReviewRow>
                ),
            )}
          </div>
        ) : (
          <div className={styles.flat}>
            {chips(groups[0]?.picks ?? [], groups[0]?.intensities)}
            <ReadingLine fields={groups[0]?.fields ?? []} />
          </div>
        )}
      </ScrollTray>
    </ScrollPanel>
  );
  return (
    <ProfileWorkspace
      identity={String(result.id ?? result.started_at)}
      data={profile}
      title={result.tea.name}
      facts={[result.tea.type_name, result.tea.year].filter(Boolean).join(' · ')}
      mode="review"
      current={active || undefined}
      onFilter={(next) => {
        choose(next ?? 0);
        toggle(false);
      }}
      Scene={ProfileScene}
      Panel={ProfilePanel}
    >
      {(showWheel) => (
        <main
          className={`workspace ${phoneStyles.workspace}`}
          data-details={expanded}
          style={{
            height: height ? height - 48 : undefined,
            gridTemplateRows: phone
              ? `auto ${phoneWheel(width, height, expanded)}px minmax(0,1fr)${primary ? ' auto' : ''}`
              : undefined,
          }}
        >
          {details}
          <div className={`circle ${styles.frame}`}>
            <ReviewWheel tree={model.tree} selected={selected} active={showWheel} />
          </div>
          <ScrollSummary
            className={`btn switch ${phoneStyles.summary}`}
            aria-expanded={expanded}
            onClick={() => toggle(!expanded)}
          >
            {phone ? (
              <>
                <span>
                  <b>{t(expanded ? 'ui.selections' : 'ui.shortDetails')}</b> · {result.tea.name}
                </span>
                <span aria-hidden>{expanded ? '⌃' : '⌄'}</span>
              </>
            ) : (
              t(expanded ? 'ui.selections' : 'ui.details')
            )}
          </ScrollSummary>
          {cards}
          {phone && primary && <footer className={phoneStyles.footer}>{primary}</footer>}
        </main>
      )}
    </ProfileWorkspace>
  );
}
