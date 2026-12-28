import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, ChipList, FlavorChip, InfusionGroup, ScrollTray, Text } from '@/design-system';
import { intensityLabel } from '@/design-system/labels/intensity';
import type { GroupDisclosure, visibleGroups } from '@/features/tasting/models/infusions/groups';

import listingStyles from '@/design-system/styles/layout/listing.module.css';
import trayStyles from '@/features/tasting/components/SelectionTray/SelectionTray.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

type TrayProps = GroupDisclosure & {
  decoration?: React.ReactNode;
  withBrowser?: boolean;
  onCurrent: (number: number) => void;
  rows: ReturnType<typeof visibleGroups>;
  remove: (id: string, n?: number) => void;
};

function useTrayFocus(active: number | undefined, remove: TrayProps['remove']) {
  const tray = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = tray.current;
    const heading = el?.querySelector<HTMLElement>('[aria-current=true] > :first-child');

    if (!el || !heading) return;

    const frame = el.getBoundingClientRect();
    const box = heading.getBoundingClientRect();

    if (box.top < frame.top || box.bottom > frame.bottom) el.scrollTop += box.top - frame.top - 12;
  }, [active]);

  function removePick(id: string, infusion?: number) {
    const el = tray.current;
    const index = el
      ? Array.from(el.querySelectorAll('button')).findIndex((b) => b === document.activeElement)
      : -1;
    remove(id, infusion);

    if (index >= 0 && el) {
      requestAnimationFrame(() => {
        if (document.activeElement !== document.body) return;

        const buttons = el.querySelectorAll('button');
        (buttons[Math.min(index, buttons.length - 1)] ?? el).focus();
      });
    }
  }

  return { tray, removePick };
}

export function SelectionTray({
  rows,
  onCurrent,
  remove,
  expanded,
  onToggle,
  decoration,
  withBrowser,
}: TrayProps) {
  const { t } = useTranslation();
  const active = rows.find((row) => row.current)?.number;
  const { tray, removePick } = useTrayFocus(active, remove);

  const selections = rows.map((row) => (
    <SelectionRow
      key={row.number}
      row={row}
      onCurrent={onCurrent}
      pickHint={t(withBrowser ? 'familyBrowser.pick' : 'ui.pickHint')}
      remove={removePick}
      expanded={expanded}
      onToggle={onToggle}
    />
  ));

  return (
    <ScrollTray
      ref={tray}
      decoration={decoration}
      className={`tray ${workspaceStyles.tray}`}
      role="region"
      tabIndex={-1}
      aria-label={t('ui.selections')}
    >
      {selections}
      <Text
        tone="caption"
        style={{ display: 'block', marginBlock: 'var(--tt-space-8)', textAlign: 'center' }}
      >
        {t(withBrowser ? 'familyBrowser.hold' : 'ui.intensityHint')}
      </Text>
    </ScrollTray>
  );
}

type RowProps = GroupDisclosure & {
  pickHint: string;
  row: TrayProps['rows'][number];
  remove: TrayProps['remove'];
  onCurrent: TrayProps['onCurrent'];
};

function SelectionRow({ row, onCurrent, expanded, onToggle, remove, pickHint }: RowProps) {
  const { t } = useTranslation();
  const { number, current, temporary } = row;
  const name = t('ui.infusion', { number });
  const label = current ? `${name} · ${t('ui.current')}` : name;
  const collapsible = !!(number && !current && expanded && onToggle);
  const open = !collapsible || expanded?.has(number);
  const chips = <SelectionChips row={row} remove={remove} name={name} />;

  if (!number) return chips;

  const selectRow = () => onCurrent(number);
  const toggleRow = () => onToggle?.(number);

  const heading = collapsible ? (
    <Button className={`disclose ${trayStyles.disclose}`} aria-expanded={open} onClick={toggleRow}>
      {label}
      <span aria-hidden>{open ? '−' : '+'}</span>
    </Button>
  ) : (
    <div>{label}</div>
  );

  if (!open) return <div className={`folded ${trayStyles.folded}`}>{heading}</div>;

  return (
    <InfusionGroup
      variant="ruled"
      className={`group ${trayStyles.group}`}
      current={current}
      selection={{ label: t('ui.switchInfusion', { number }), onSelect: selectRow }}
      heading={heading}
    >
      {temporary ? <p>{pickHint}</p> : chips}
    </InfusionGroup>
  );
}

function SelectionChips({
  row,
  remove: removePick,
  name,
}: Pick<RowProps, 'row' | 'remove'> & { name: string }) {
  const { t, i18n } = useTranslation();
  const { items, number, intensities } = row;

  const chips = items.map((aroma) => {
    const text = aroma.label(i18n.language);

    return (
      <FlavorChip
        key={aroma.id}
        className="pill"
        variant="live"
        label={text}
        id={aroma.id}
        intensity={intensityLabel(t, intensities?.[aroma.id])}
        infusion={number}
        color={aroma.getColor()}
        removeLabel={t('ui.remove', { label: text }) + (number ? ' · ' + name : '')}
        onRemove={removePick}
      />
    );
  });

  return <ChipList className={`chips ${listingStyles.chips}`}>{chips}</ChipList>;
}
