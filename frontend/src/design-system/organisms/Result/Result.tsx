import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { projectReview, selectReview } from '@/shared/models/tasting';
import type { Display } from '@/shared/types/tasting';
import { reviewProfile } from '@/shared/models/profile';
import { tastingDate } from '@/shared/i18n/format';
import { phoneWheel } from '@/shared/utils/wheelSize';

import { phoneRows } from '@/design-system/styles/layout/phoneRows';
import { useSquare } from '@/shared/hooks';
import { FlowingProvider } from '@/design-system/organisms/FamilyBrowser/FlowingProvider';
import ReviewWheel from '@/design-system/organisms/ReviewWheel';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import { wheelName } from '@/design-system/profile/styles/catalog';
import { ActionRow, Heading, Icon, Landscape, Rating, ScrollPanel, Text } from '@/design-system';
import { PaneSwitch } from '@/design-system/molecules/scroll/PaneSwitch';
import { ReviewSelections } from '@/design-system/organisms/Result/ReviewSelections';

import styles from '@/design-system/styles/review.module.css';
import phoneStyles from '@/design-system/styles/phone.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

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

type ResultProps = {
  result: Display & { id?: number };
  actions?: ReactNode;
  primary?: ReactNode;
};

type ReviewDetailsProps = ResultProps & { phone: boolean; facts: string };

function ReviewDetails({ result, facts, actions, primary, phone }: ReviewDetailsProps) {
  const { t, i18n } = useTranslation();

  const footer =
    actions || (!phone && primary) ? (
      <footer className={styles.stack}>
        {actions}
        {!phone && primary}
      </footer>
    ) : undefined;

  return (
    <ScrollPanel
      title={t('ui.details')}
      compact={phone}
      hideTitle={phone}
      className={`panel details ${workspaceStyles.panel} ${workspaceStyles.details}`}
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
            <Text tone="caption">{tastingDate(result.started_at, i18n.language, true)}</Text>
          </time>
        </div>
        {result.wheel?.edition && (
          <ActionRow data-saved-wheel={result.wheel.edition.key}>
            <Icon glyph="Lock" />
            <Text>
              {t('styleGallery.saved')} · {wheelName(result.wheel.edition, t)}
            </Text>
          </ActionRow>
        )}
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
}

export function Result({ result, actions, primary }: ResultProps) {
  const { width, height } = useReviewSize();
  const wheel = useSquare();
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
  const infusion = result.tracking
    ? profile.groups.find((group) => group.number === active)
    : profile.groups[0];
  const details = (
    <ReviewDetails
      result={result}
      facts={model.facts}
      actions={actions}
      primary={primary}
      phone={phone}
    />
  );

  const inspect = () => toggle(false);
  const changeFilter = (next: number | undefined) => {
    choose(next ?? 0);
    toggle(false);
  };

  const renderResult = (showWheel: boolean) => {
    const toggleDetails = () => toggle(!expanded);
    const showChoices = () => toggle(false);

    return (
      <FlowingProvider
        width={showWheel ? wheel.size : 0}
        identity={String(result.id ?? result.started_at)}
        onOpen={showChoices}
      >
        <main
          className={`workspace ${workspaceStyles.workspace} ${phoneStyles.workspace}`}
          data-details={expanded}
          style={{
            height: height ? `calc(${height - 48}px - var(--notice-height, 0px))` : undefined,
            gridTemplateRows: phone
              ? phoneRows(phoneWheel(width, height, expanded), !!primary)
              : undefined,
          }}
        >
          {details}
          <div className={`circle ${workspaceStyles.circle} ${styles.frame}`}>
            <ReviewWheel
              bounds={wheel}
              tree={model.tree}
              selected={selected}
              active={showWheel}
              infusion={infusion}
            />
          </div>
          <PaneSwitch
            active={expanded}
            phone={phone}
            teaName={result.tea.name}
            onSwitch={toggleDetails}
          />
          <ReviewSelections
            model={model}
            selected={selected}
            phone={phone}
            tracking={result.tracking}
            active={active}
            choose={choose}
          />
          {phone && primary && <footer className={phoneStyles.footer}>{primary}</footer>}
        </main>
      </FlowingProvider>
    );
  };

  return (
    <ProfileWorkspace
      identity={String(result.id ?? result.started_at)}
      data={profile}
      title={result.tea.name}
      facts={[result.tea.type_name, result.tea.year].filter(Boolean).join(' · ')}
      mode="review"
      edition={result.wheel?.edition}
      revision={result.wheel?.revision}
      current={active || undefined}
      onInspect={inspect}
      onFilter={changeFilter}
      Scene={ProfileScene}
      Panel={ProfilePanel}
    >
      {renderResult}
    </ProfileWorkspace>
  );
}
