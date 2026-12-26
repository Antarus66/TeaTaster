import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { projectReview, selectReview, type Display } from '@/domain/tasting';
import { reviewProfile } from '@/domain/profile';
import { tastingDate } from '@/shared/i18n/format';
import { phoneWheel } from '@/shared/hooks';

import ReviewWheel from '@/design-system/organisms/ReviewWheel';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import {
  ActionRow,
  Heading,
  Landscape,
  Rating,
  ScrollPanel,
  ScrollSummary,
  Text,
} from '@/design-system';
import { ReviewSelections } from '@/design-system/organisms/Result/ReviewSelections';

import styles from '@/design-system/styles/review.module.css';
import phoneStyles from '@/design-system/styles/phone.module.css';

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
