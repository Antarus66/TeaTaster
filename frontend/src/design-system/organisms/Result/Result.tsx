import type { Display } from '@/domain/tasting';
import { useState, useMemo, type ReactNode, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReviewWheel from '../ReviewWheel/ReviewWheel';
import ProfileWorkspace from '../ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '../ProfileScene/ProfileScene';
import ProfilePanel from '../ProfilePanel/ProfilePanel';
import { reviewProfile } from '@/domain/profile';

import { ActionRow, ScrollPanel, ScrollSummary, Landscape, Heading, Rating, Text } from '../..';
import { tastingDate } from '@/shared/i18n/format';
import { ReviewSelections } from './ReviewSelections/ReviewSelections';
import { projectReview, selectReview } from '@/domain/tasting';
import styles from '../../styles/review.module.css';

import phoneStyles from '../../styles/phone.module.css';
import { phoneWheel } from '@/shared/hooks';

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
  const profile = useMemo(() => reviewProfile(model, result.tracking), [model, result.tracking]);
  const { active, selected } = selectReview(model, number);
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
          {model.facts && (
            <div>
              <Text tone="muted">{model.facts}</Text>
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
          <ReviewSelections
            model={model}
            phone={phone}
            tracking={result.tracking}
            active={active}
            choose={choose}
          />
          {phone && primary && <footer className={phoneStyles.footer}>{primary}</footer>}
        </main>
      )}
    </ProfileWorkspace>
  );
}
