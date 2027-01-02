import {
  ShinoShelf,
  Alert,
  FlowingProvider,
  type CategoryDestination,
  Button,
  Heading,
  Landscape,
  phoneRows,
  ScrollPanel,
  ScrollToolbar,
  Text,
} from '@/design-system';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

import { phoneWheel } from '@/shared/utils/wheelSize';
import { useSquare } from '@/shared/hooks';
import type { api } from '@/shared/http';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';

import { useWorkspaceSize } from '@/features/tasting/hooks/useWorkspaceSize';
import { useAssignments } from '@/features/tasting/components/LiveWorkspace/useAssignments';
import { useWorkspacePanes } from '@/features/tasting/components/LiveWorkspace/useWorkspacePanes';
import { PaneSwitch } from '@/design-system/molecules/scroll/PaneSwitch';
import { LiveWheel } from '@/features/tasting/components/LiveWorkspace/LiveWheel';
import { useDraft } from '@/features/tasting/hooks/useDraft';
import { WheelSwitchNotice } from '@/features/tasting/components/LiveWorkspace/WheelSwitchNotice/WheelSwitchNotice';
import Save from '@/features/tasting/components/Save/Save';
import type { BeforeSave } from '@/features/tasting/services/saveTasting';
import { useLiveProfile } from '@/features/tasting/components/LiveWorkspace/useLiveProfile';
import { AssignmentDialog } from '@/features/tasting/components/AssignmentDialog';
import Tracking from '@/features/tasting/components/Tracking/Tracking';
import AromaList from '@/features/tasting/components/AromaList';

import styles from '@/design-system/styles/phone.module.css';
import signInStyles from '@/features/tasting/components/LiveWorkspace/signIn.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

type LiveWorkspaceProps = {
  owner?: string;
  beforeSave?: BeforeSave;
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
  const { area, dimensions } = useWorkspaceSize();
  const panes = useWorkspacePanes(draft, initialDetails, remember);
  const [strengthByDraft, setStrengthByDraft] = useState<{ id: string; enabled: boolean }>();
  const strength =
    strengthByDraft && strengthByDraft.id === draft?.id ? strengthByDraft.enabled : true;
  const toggleStrength = () => {
    if (draft) setStrengthByDraft({ id: draft.id, enabled: !strength });
  };
  const [selection, setTea] = useState<{ id: string; name: string; facts?: string }>();

  const phone = dimensions.width > 0 && dimensions.width <= 570;
  const showArt = dimensions.width > 570;
  const tea = selection?.id === draft?.id ? selection : undefined;
  const teaName = tea?.name || t('ui.selectTea');
  const live = useLiveProfile(draft, panes.showSelections, request);
  const { tree, picks, group, retry, picker, message } = live;
  const notice = retry && (
    <Alert role="status">
      {t('ui.legacyWheel')} <Button onClick={retry}>{t('ui.retry')}</Button>
    </Alert>
  );
  const noticeInDetails = !phone && !dimensions.wide && panes.active;
  const diameter = phoneWheel(dimensions.width, dimensions.height, panes.active, !!notice);
  const paneSwitch = (
    <PaneSwitch
      pending={!!draft?.pending}
      active={panes.active}
      phone={phone}
      teaName={teaName}
      onSwitch={panes.switchPane}
    />
  );
  const { trackingRef, assigning, startAssignment, closeAssignment } = useAssignments(draft, area);

  const tracking = draft && !draft.pending && (
    <ScrollToolbar ref={trackingRef}>
      <Tracking
        key={draft.id}
        phone={phone}
        divided={dimensions.wide && !!owner}
        draft={draft}
        onAssign={startAssignment}
        strength={strength}
        onStrength={toggleStrength}
      />
    </ScrollToolbar>
  );

  const detailsPanel = (
    <ScrollPanel
      appearance="celadon-silk"
      title={t('ui.details')}
      className={`panel details ${workspaceStyles.panel} ${workspaceStyles.details} ${styles.details}`}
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
      {noticeInDetails && notice}
      {guest && <Text tone="muted">{t('ui.shortLocal')}</Text>}
      {draft && owner && (
        <Save
          owner={owner}
          beforeSave={props.beforeSave}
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

  const selectionsPanel = (destination: CategoryDestination) => (
    <ScrollPanel
      appearance="celadon-silk"
      title={t('ui.selections')}
      className={`panel picks ${workspaceStyles.panel} ${workspaceStyles.picks} ${styles.picks}`}
      hideTitle={phone}
      compact={phone}
      toolbar={!dimensions.wide && tracking}
    >
      {!strength && draft && !draft.pending && (
        <Text
          tone="caption"
          style={{ display: 'block', marginBlock: 'var(--tt-space-8)', textAlign: 'center' }}
        >
          {t(
            destination === 'list' || destination === 'fan'
              ? 'familyBrowser.hold'
              : 'ui.intensityHint',
          )}
        </Text>
      )}
      {destination === 'list' && !draft?.pending && <ShinoShelf />}
      {!phone && !noticeInDetails && notice}
      {destination === 'list' && tree && draft && !draft.pending && (
        <LiveWheel
          draft={draft}
          size="browser"
          tree={tree}
          picks={picks}
          group={group}
          strength={strength}
        />
      )}
      {draft && !draft.pending && (
        <AromaList
          selected={picks}
          grouped={destination === 'list' || destination === 'fan'}
          onCurrent={live.changeInfusion}
          decoration={showArt && <Landscape scene="valley" />}
          {...(phone ? panes.disclosure : {})}
        />
      )}
      {draft?.pending && <p>{t('ui.pending')}</p>}
    </ScrollPanel>
  );

  const renderWorkspace = (editable: boolean) => {
    const contents = (destination: CategoryDestination) => (
      <div
        ref={area}
        className={`workspace ${workspaceStyles.workspace} ${styles.workspace}`}
        style={phone ? { gridTemplateRows: phoneRows(diameter, true) } : undefined}
        data-details={panes.active}
        data-compact-wheel={diameter !== undefined && diameter < 112}
      >
        {detailsPanel}
        <div className={`circle ${workspaceStyles.circle}`} ref={ref}>
          {editable && size > 0 && tree && draft && (
            <LiveWheel
              draft={draft}
              size={size}
              tree={tree}
              picks={picks}
              group={group}
              strength={strength}
            />
          )}
        </div>
        {phone && notice ? (
          <div className={styles.summaryWithNotice}>
            {paneSwitch}
            {notice}
          </div>
        ) : (
          paneSwitch
        )}
        {selectionsPanel(destination)}
        {assigning && (
          <AssignmentDialog draft={assigning} selected={picks} onClose={closeAssignment} />
        )}
      </div>
    );

    return (
      <FlowingProvider
        width={editable && !draft?.pending ? size : 0}
        identity={[draft?.id, draft?.wheel.id].join(':')}
        onOpen={panes.active && !draft?.pending ? panes.showSelections : undefined}
      >
        {contents}
      </FlowingProvider>
    );
  };

  return (
    <>
      {message && <WheelSwitchNotice {...message} />}
      <ProfileWorkspace
        identity={draft ? draft.owner + ':' + draft.id : ''}
        mode="live"
        edition={draft?.wheel.edition}
        revision={draft?.wheel.revision}
        picker={picker}
        data={live.profile}
        current={group || undefined}
        pending={!!draft?.pending}
        title={teaName}
        facts={tea?.facts}
        Scene={ProfileScene}
        Panel={ProfilePanel}
        onInspect={panes.showSelections}
        onCurrent={live.changeInfusion}
      >
        {renderWorkspace}
      </ProfileWorkspace>
    </>
  );
}
