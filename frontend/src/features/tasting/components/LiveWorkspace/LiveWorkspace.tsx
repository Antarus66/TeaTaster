import { useTranslation } from 'react-i18next';
import { useRef, useState } from 'react';

import {
  Heading,
  Landscape,
  ScrollPanel,
  ScrollSummary,
  ScrollToolbar,
  Text,
} from '@/design-system';
import { phoneWheel, useSquare } from '@/shared/hooks';
import type { Aroma } from '@/domain/wheel';
import type { Draft } from '@/domain/tasting';
import type { api } from '@/shared/http';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';

import { useWorkspaceSize } from '@/features/tasting/hooks/useWorkspaceSize';
import { useWorkspacePanes } from '@/features/tasting/components/LiveWorkspace/useWorkspacePanes';
import { LiveWheel } from '@/features/tasting/components/LiveWorkspace/LiveWheel';
import { useDraft } from '@/features/tasting/hooks/Drafts';
import Save from '@/features/tasting/components/Save/Save';
import { useLiveProfile } from '@/features/tasting/components/LiveWorkspace/useLiveProfile';
import { AssignmentDialog } from '@/features/tasting/components/AssignmentDialog';
import Tracking from '@/features/tasting/components/Tracking/Tracking';
import AromaList from '@/features/tasting/components/AromaList';

import styles from '@/design-system/styles/phone.module.css';
import signInStyles from '@/features/tasting/components/LiveWorkspace/signIn.module.css';

type LiveWorkspaceProps = {
  owner?: string;
  refresh: () => void;
  signIn: React.ReactNode;
  initialDetails?: string | null;
  remember?: (id: string | null) => void;
  request?: typeof api;
};

export function LiveWorkspace(props: LiveWorkspaceProps) {
  const { owner, refresh, signIn, initialDetails = null, remember, request } = props;
  const { t } = useTranslation();
  const { draft } = useDraft();
  const { ref, size } = useSquare();
  const guest = !!draft && !owner;
  const [assigning, setAssigning] = useState<{ draft: Draft; picks: Aroma[] }>();
  const { area, dimensions } = useWorkspaceSize();
  const panes = useWorkspacePanes(draft, initialDetails, remember);
  const [selection, setTea] = useState<{ id: string; name: string; facts?: string }>();

  const phone = dimensions.width > 0 && dimensions.width <= 570;
  const showArt = dimensions.width > 570;
  const tea = selection?.id === draft?.id ? selection : undefined;
  const live = useLiveProfile(draft, panes.showSelections);
  const { tree, picks, group } = live;
  const diameter = phoneWheel(dimensions.width, dimensions.height, panes.active);
  const trackingRef = useRef<HTMLDivElement>(null);

  function closeAssignment() {
    setAssigning(undefined);
    // Rotation can unmount the element to which Dialog normally returns focus.
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;

      const selector = 'input[type=checkbox], button';
      const target = trackingRef.current?.querySelector<HTMLElement>(selector);

      if (target?.getClientRects().length) return target.focus();

      area.current?.querySelector<HTMLButtonElement>('.switch')?.focus();
    });
  }

  const tracking = draft && !draft.pending && (
    <ScrollToolbar ref={trackingRef}>
      <Tracking
        key={draft.id}
        phone={phone}
        draft={draft}
        onAssign={() => setAssigning({ draft, picks })}
      />
    </ScrollToolbar>
  );

  const detailsPanel = (
    <ScrollPanel
      title={t('ui.details')}
      className={`panel details ${styles.details}`}
      hideTitle={phone}
      compact={phone}
      toolbar={guest && dimensions.wide && tracking}
      decoration={guest && showArt && <Landscape scene="hills" />}
      footer={
        guest && (
          <footer
            className={`${styles.guestFooter} ${signInStyles.footer}`}
            role="group"
            aria-label={t('ui.keep')}
          >
            <Heading level={3} size="brewing">
              {t('ui.keep')}
            </Heading>
            {signIn}
          </footer>
        )
      }
    >
      {guest && <Text tone="muted">{t('ui.shortLocal')}</Text>}
      {draft && owner && (
        <Save
          owner={owner}
          refresh={refresh}
          decoration={showArt && <Landscape scene="hills" />}
          tracking={dimensions.wide && tracking}
          request={request}
          key={draft.id}
          phone={phone}
          reveal={panes.reveal}
          setTea={setTea}
        />
      )}
    </ScrollPanel>
  );

  const selectionsPanel = (
    <ScrollPanel
      title={t('ui.selections')}
      className={`panel picks ${styles.picks}`}
      hideTitle={phone}
      compact={phone}
      toolbar={!dimensions.wide && tracking}
    >
      {draft && !draft.pending && (
        <AromaList
          selected={picks}
          decoration={showArt && <Landscape scene="valley" />}
          {...(phone ? panes.disclosure : {})}
        />
      )}
      {draft?.pending && <p>{t('ui.pending')}</p>}
    </ScrollPanel>
  );

  return (
    <ProfileWorkspace
      identity={draft ? draft.owner + ':' + draft.id : ''}
      mode="live"
      data={live.profile}
      current={group || undefined}
      pending={!!draft?.pending}
      title={tea?.name || t('ui.selectTea')}
      facts={tea?.facts}
      Scene={ProfileScene}
      Panel={ProfilePanel}
      onCurrent={live.changeInfusion}
    >
      {(editable) => (
        <div
          ref={area}
          className={`workspace ${styles.workspace}`}
          style={phone ? { gridTemplateRows: `auto ${diameter}px minmax(0,1fr) auto` } : undefined}
          data-details={panes.active}
          data-compact-wheel={diameter !== undefined && diameter < 112}
        >
          {detailsPanel}
          <div className="circle" ref={ref}>
            {editable && size > 0 && tree && draft && (
              <LiveWheel draft={draft} size={size} tree={tree} picks={picks} group={group} />
            )}
          </div>
          <ScrollSummary
            className={`btn switch ${styles.summary}`}
            disabled={!!draft?.pending}
            aria-expanded={panes.active}
            onClick={panes.switchPane}
          >
            {phone ? (
              <>
                <span>
                  <b>{t(panes.active ? 'ui.selections' : 'ui.shortDetails')}</b> ·{' '}
                  {tea?.name || t('ui.selectTea')}
                </span>
                <span aria-hidden>{panes.active ? '⌃' : '⌄'}</span>
              </>
            ) : (
              t(panes.active ? 'ui.selections' : 'ui.details')
            )}
          </ScrollSummary>
          {selectionsPanel}
          {assigning && assigning.draft.id === draft?.id && !draft?.pending && (
            <AssignmentDialog
              draft={assigning.draft}
              selected={assigning.picks}
              onClose={closeAssignment}
            />
          )}
        </div>
      )}
    </ProfileWorkspace>
  );
}
