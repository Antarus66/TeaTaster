import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Landscape, ScrollPanel, ScrollToolbar, phoneRows } from '@/design-system';
import { PaneSwitch } from '@/design-system/molecules/scroll/PaneSwitch';
import ProfilePanel from '@/design-system/organisms/ProfilePanel/ProfilePanel';
import ProfileScene from '@/design-system/organisms/ProfileScene/ProfileScene';
import ProfileWorkspace from '@/design-system/organisms/ProfileWorkspace/ProfileWorkspace';
import { SessionContext } from '@/features/account';
import { Layout } from '@/features/shell';
import { DraftContext, useDraft } from '@/features/tasting';
import AromaList from '@/features/tasting/components/AromaList';
import { AssignmentDialog } from '@/features/tasting/components/AssignmentDialog';
import { useAssignments } from '@/features/tasting/components/LiveWorkspace/useAssignments';
import { useWorkspacePanes } from '@/features/tasting/components/LiveWorkspace/useWorkspacePanes';
import Save from '@/features/tasting/components/Save/Save';
import Tracking from '@/features/tasting/components/Tracking/Tracking';
import { useWorkspaceSize } from '@/features/tasting/hooks/useWorkspaceSize';
import type { Draft } from '@/features/tasting/models/draft';
import { liveProfile } from '@/features/tasting/models/infusions/liveProfile';
import { useSquare } from '@/shared/hooks';
import { AromaTree } from '@/shared/models/wheel';
import { phoneWheel } from '@/shared/utils/wheelSize';

import { spring } from '@stories/review/springMist';
import { liveDraft } from '@stories/tasting/LiveFixture';
import { InkWheel, type Study } from '@stories/InkWheelPrototype/InkWheel';

import layout from '@/design-system/styles/layout/workspace.module.css';
import mobile from '@/design-system/styles/phone.module.css';

const tea = spring.tea;
const member = {
  id: liveDraft.owner,
  name: 'Pat',
  role: 'member' as const,
  image: null,
  membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
  premium_styles: false,
};
const tree = new AromaTree(liveDraft.wheel.root);
const noop = () => {};

const sample: Draft = {
  ...liveDraft,
  brewing: { 2: { temperature: 85, volume: 150, weight: 4, seconds: 30 } },
};

const responses = new Map<string, unknown>([
  ['teas/', { results: [tea], next: null }],
  ['tea-types/', [{ id: tea.type, name: tea.type_name }]],
  ['session/', { user: member }],
  ['tastings/', { draft_id: sample.id, id: 1 }],
]);

async function localRequest<T>(path: string): Promise<T> {
  if (!responses.has(path)) throw Error('Offline preview');

  return responses.get(path) as T;
}

export function Workspace({ study }: { study: Study }) {
  const [draft, setDraft] = useState(sample);
  const edit = async (update: (d: Draft) => Draft) => {
    const next = update(draft);
    setDraft({ ...next, revision: draft.revision + 1 });
    return true;
  };

  const release = async () => setDraft((current) => ({ ...current, pending: undefined }));
  return (
    <SessionContext.Provider
      value={{ user: member, failed: false, login: noop, logout: noop, refresh: noop }}
    >
      <DraftContext.Provider
        value={{ draft, ready: true, resume: noop, start: noop, acknowledge: release, edit }}
      >
        <Layout tasting>
          <Tasting draft={draft} study={study} />
        </Layout>
      </DraftContext.Provider>
    </SessionContext.Provider>
  );
}

function Tasting({ draft, study }: { draft: Draft; study: Study }) {
  const { t, i18n } = useTranslation();
  const { edit } = useDraft();
  const { ref, size } = useSquare();
  const { area, dimensions } = useWorkspaceSize();
  const panes = useWorkspacePanes(draft, null);
  const { trackingRef, assigning, startAssignment, closeAssignment } = useAssignments(draft, area);
  const phone = dimensions.width <= 570;
  const diameter = phoneWheel(dimensions.width, dimensions.height, panes.active);
  // Let very short phones scroll the sheet before the ring becomes too small to read.
  const short = diameter !== undefined && diameter < 280 && dimensions.height < 700;
  const rows = short
    ? 'auto min(calc(100vw - 2 * var(--tt-space-16)), 320px) minmax(176px, 1fr) auto'
    : phoneRows(diameter, true);
  const selected = tree.leaves().filter((leaf) => draft.picks[leaf.id]);
  const data = liveProfile(draft, tree, i18n.language, t);
  const onCurrent = (current: number) => void edit((d) => ({ ...d, current }));
  const tracking = (
    <ScrollToolbar ref={trackingRef}>
      <Tracking phone={phone} draft={draft} onAssign={startAssignment} />
    </ScrollToolbar>
  );

  const contents = (active: boolean) => (
    <div
      ref={area}
      className={`workspace ${layout.workspace} ${mobile.workspace}`}
      style={phone ? { gridTemplateRows: rows, minHeight: short ? 650 : undefined } : undefined}
      data-details={panes.active}
    >
      <ScrollPanel
        title={t('ui.details')}
        hideTitle={phone}
        compact={phone}
        className={`panel details ${layout.panel} ${layout.details} ${mobile.details}`}
      >
        <Save
          owner={draft.owner}
          refresh={noop}
          request={localRequest}
          phone={phone}
          tracking={dimensions.wide && tracking}
          decoration={!phone && <Landscape scene="hills" />}
          reveal={panes.reveal}
        />
      </ScrollPanel>
      <div className={`circle ${layout.circle}`} ref={ref}>
        {active && size > 0 && <InkWheel study={study} tree={tree} size={size} draft={draft} />}
      </div>
      <PaneSwitch
        active={panes.active}
        phone={phone}
        teaName={tea.name}
        onSwitch={panes.switchPane}
      />
      <ScrollPanel
        title={t('ui.selections')}
        hideTitle={phone}
        compact={phone}
        className={`panel picks ${layout.panel} ${layout.picks} ${mobile.picks}`}
        toolbar={!dimensions.wide && tracking}
      >
        <AromaList
          onCurrent={onCurrent}
          selected={selected}
          decoration={!phone && <Landscape scene="valley" />}
          {...(phone ? panes.disclosure : {})}
        />
      </ScrollPanel>
      {assigning && (
        <AssignmentDialog draft={assigning} selected={selected} onClose={closeAssignment} />
      )}
    </div>
  );

  return (
    <div
      style={
        short ? { maxHeight: 'calc(100dvh - var(--tt-size-header))', overflowY: 'auto' } : undefined
      }
    >
      <ProfileWorkspace
        identity={draft.id}
        mode="live"
        pending={false}
        revision={draft.wheel.revision}
        data={data}
        current={draft.tracking ? draft.current : undefined}
        onCurrent={onCurrent}
        title={tea.name}
        facts={tea.type_name}
        Scene={ProfileScene}
        Panel={ProfilePanel}
      >
        {contents}
      </ProfileWorkspace>
    </div>
  );
}
