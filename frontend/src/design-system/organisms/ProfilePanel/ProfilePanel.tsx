import { useId, useMemo, useSyncExternalStore } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { useAppearance } from '@/design-system/profile/styles/appearance';
import { citrusPigment } from '@/design-system/wheels/designs/Citrus/profile';
import { locale } from '@/shared/i18n/format';
import { layout } from '@/shared/models/wheel';
import type {
  PanelProps,
  PanelTab,
  ProfileData,
  ProfileGroup,
  Selection,
} from '@/shared/types/profile';

import { AllControl, Heading, ScrollPanel, TabPanel, Tabs, TraceSelect } from '@/design-system';
import { profileIntensity } from '@/design-system/labels/profile';
import { Infusions } from '@/design-system/organisms/ProfilePanel/Infusions';
import { Table } from '@/design-system/organisms/ProfilePanel/Table';
import { useReveal } from '@/design-system/organisms/ProfilePanel/useReveal';

import s from '@/design-system/organisms/ProfilePanel/ProfilePanel.module.css';

const compact =
  '(max-width: 760px), (max-width: 1120px) and (orientation: portrait), (max-height: 490px)';

function subscribe(onResize: () => void) {
  const media = window.matchMedia?.(compact);
  media?.addEventListener('change', onResize);
  return () => media?.removeEventListener('change', onResize);
}

function choices({ tree, groups }: ProfileData, language: string, citrus: boolean) {
  const picked = new Set(groups.flatMap((group) => group.picks));
  const order = new Intl.Collator(locale(language));
  const { outer, taste, character } = tree ? layout(tree) : { outer: [], taste: [], character: [] };
  const labels = [...outer, ...taste, ...character]
    .filter((leaf) => picked.has(leaf.id))
    .map((leaf) => ({
      id: leaf.id,
      color: citrus ? citrusPigment(leaf) : leaf.getColor(),
      label: leaf.label(language),
    }));
  const byId = new Map(labels.map((item) => [item.id, item]));
  const rows = outer
    .flatMap((leaf) => byId.get(leaf.id) ?? [])
    .sort((a, b) => order.compare(a.label, b.label) || a.id.localeCompare(b.id));
  const names = (group: ProfileGroup) =>
    group.picks
      .map((id) => byId.get(id)?.label)
      .filter(Boolean)
      .join(' · ');

  return { rows, byId, names };
}

function selectionDetails(
  { tracking, groups }: ProfileData,
  selection: Selection,
  { rows, byId, names }: ReturnType<typeof choices>,
  empty: string,
  t: TFunction,
) {
  const number = 'number' in selection ? selection.number : undefined;
  const aroma = 'id' in selection ? byId.get(selection.id) : undefined;
  const current = groups.find((group) => group.number === number);
  const matches = aroma
    ? groups.filter((group) => group.picks.includes(aroma.id)).map((group) => group.number)
    : [];
  const groupName = number ? t('ui.infusion', { number }) : '';

  let summary = tracking ? t('ui.allInfusions') : t('ui.allAromas');
  let detail = t(tracking ? 'profile.guidance' : 'profile.sessionGuidance');

  if (aroma) {
    summary = [aroma.label, groupName].filter(Boolean).join(' · ');
    detail =
      selection.kind === 'cell' || !tracking
        ? profileIntensity(t, current?.intensities?.[aroma.id])
        : t('ui.reviewTitle') + ' ' + matches.join(', ');
  } else if (number || current) {
    const readings = current?.fields.map((field) => field.value + ' ' + field.unit).join(' · ');
    summary = [groupName || summary, readings].filter(Boolean).join(' · ');
    detail = (current && names(current)) || empty;
  } else if (!rows.length) {
    detail = t('profile.empty');
  }

  const traceSummary = groupName || (aroma && tracking ? matches.join(' · ') : t('ui.allAromas'));
  return { aroma, traceSummary, summary, detail };
}

export default function ProfilePanel({ data, state, dispatch, mode, title, facts }: PanelProps) {
  const {
    t,
    i18n: { language },
  } = useTranslation();
  const id = useId();
  const small = useSyncExternalStore(
    subscribe,
    () => !!window.matchMedia?.(compact).matches,
    () => false,
  );
  const citrus = useAppearance().style === 'citrus';
  const choicesForPanel = useMemo(() => choices(data, language, citrus), [data, language, citrus]);
  const { rows, names } = choicesForPanel;
  const { tracking, groups } = data;
  const { panel, selection } = state;
  const context = tracking ? t('profile.panel') : t('ui.selections');
  const empty = t(mode === 'live' ? 'profile.start' : 'profile.empty');
  const tray = useReveal(panel, selection, language);
  const select = (selection: Selection) => dispatch({ type: 'select', selection });
  const props = { groups, selection, select };
  const noAromas = !groups.length || (panel === 'table' && !rows.length);
  const { aroma, traceSummary, summary, detail } = selectionDetails(
    data,
    selection,
    choicesForPanel,
    empty,
    t,
  );

  const selectTrace = (id: string) => select(id ? { kind: 'aroma', id } : { kind: 'all' });

  const switchPanel = (panel: PanelTab) => dispatch({ type: 'panel', panel });

  const showAll = () => select({ kind: 'all' });

  return (
    <ScrollPanel
      appearance="celadon-silk"
      title={context}
      hideTitle
      compact={small}
      className={s.scroll}
    >
      <div className={s.intro}>
        <div className={s.facts}>
          {t(mode === 'live' ? 'profile.current' : 'profile.review')}
          {facts && (
            <>
              {' '}
              <span aria-hidden="true" />
              {facts}
            </>
          )}
        </div>
        <Heading level={1}>{title || t('ui.selectTea')}</Heading>
        <TraceSelect
          label={t('profile.trace')}
          options={rows}
          value={aroma?.id ?? ''}
          summary={traceSummary}
          onChange={selectTrace}
        />
      </div>
      <div className={s.bar}>
        <Tabs<PanelTab>
          id={id}
          placement="panel"
          label={context}
          value={panel}
          items={[
            { value: 'table', label: t('profile.table') },
            { value: 'infusions', label: t('ui.reviewTitle') },
          ]}
          onChange={switchPanel}
        />
        {tracking && (
          <AllControl
            label={t('profile.all')}
            all={selection.kind === 'all'}
            disabled={!groups.length}
            onAll={showAll}
          />
        )}
      </div>
      <TabPanel id={id} value={panel} ref={tray} className={s.tray}>
        {panel === 'table' ? (
          <Table {...props} rows={rows} label={context} />
        ) : (
          <div>
            <Infusions {...props} rows={rows} names={names} />
          </div>
        )}
        {noAromas && <p className={s.empty}>{empty}</p>}
      </TabPanel>
      <div className={s.readout} role="status" tabIndex={0} aria-atomic="true">
        <strong>{summary}</strong>
        {!(noAromas && detail === empty) && detail}
      </div>
    </ScrollPanel>
  );
}
