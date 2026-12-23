import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ChipList, FlavorChip, InfusionGroup } from '../../../design-system';
import scroll from '../../../design-system/Scroll.module.css';
import { countLabel } from '../../../i18n/format';
import type { Aroma } from '../../../models/aroma/AromaTree';
import { visibleGroups, type GroupDisclosure } from '../../../models/groups';
import { toggle } from '../../../models/drafts';
import { useDraft } from '../../Drafts';

type TrayProps = GroupDisclosure & {
  rows: ReturnType<typeof visibleGroups>;
  remove: (id: string, n?: number) => void;
};
export function SelectionTray({ rows, remove, expanded, onToggle }: TrayProps) {
  const { t, i18n } = useTranslation();
  const tray = useRef<HTMLDivElement>(null);
  const active = rows.find((row) => row.current)?.number;
  useEffect(() => {
    const el = tray.current;
    const heading = el?.querySelector<HTMLElement>('[aria-current=true] > :first-child');
    if (!el || !heading) return;
    const frame = el.getBoundingClientRect(),
      box = heading.getBoundingClientRect();
    if (box.top < frame.top || box.bottom > frame.bottom) el.scrollTop += box.top - frame.top - 12;
  }, [active]);
  function removePick(id: string, n?: number) {
    const el = tray.current;
    const index = el
      ? Array.from(el.querySelectorAll('button')).findIndex((b) => b === document.activeElement)
      : -1;
    remove(id, n);
    if (index >= 0 && el)
      requestAnimationFrame(() => {
        if (document.activeElement !== document.body) return;
        const buttons = el.querySelectorAll('button');
        (buttons[Math.min(index, buttons.length - 1)] ?? el).focus();
      });
  }
  return (
    <div
      ref={tray}
      className={`tray ${scroll.tray}`}
      role="region"
      tabIndex={-1}
      aria-label={t('ui.selections')}
    >
      {rows.map(({ number, items, current, temporary }) => {
        const name = t('ui.infusion', { number });
        const label = [
          name,
          current ? t('ui.current') : null,
          temporary ? t('ui.noPicks') : countLabel(items.length, i18n.language),
        ]
          .filter(Boolean)
          .join(' · ');
        const collapsible = !!(number && !current && expanded && onToggle);
        const open = !collapsible || expanded?.has(number);
        const chips = (
          <ChipList className="chips" key={number}>
            {items.map((n) => {
              const text = n.label(i18n.language);
              return (
                <FlavorChip
                  key={n.id}
                  className="pill"
                  variant="live"
                  label={text}
                  id={n.id}
                  infusion={number}
                  color={n.getColor()}
                  removeLabel={t('ui.remove', { label: text }) + (number ? ' · ' + name : '')}
                  onRemove={removePick}
                />
              );
            })}
          </ChipList>
        );
        if (!number) return chips;
        const heading = collapsible ? (
          <Button className="disclose" aria-expanded={open} onClick={() => onToggle?.(number)}>
            {label}
            <span aria-hidden>{open ? '−' : '+'}</span>
          </Button>
        ) : (
          <div>{label}</div>
        );
        if (!open)
          return (
            <div key={number} className={`folded ${scroll.folded}`}>
              {heading}
            </div>
          );
        return (
          <InfusionGroup
            variant="ruled"
            className="group"
            key={number}
            current={current}
            heading={heading}
          >
            {temporary ? <p>{t('ui.pickHint')}</p> : chips}
          </InfusionGroup>
        );
      })}
    </div>
  );
}
export default function AromaList({ selected, ...props }: { selected: Aroma[] } & GroupDisclosure) {
  const { draft, edit } = useDraft();
  const { i18n } = useTranslation();
  if (!draft) return null;
  return (
    <SelectionTray
      {...props}
      rows={visibleGroups(draft, selected, i18n.language)}
      remove={(id, n) => void edit((d) => (d.pending ? d : toggle(d, id, n)))}
    />
  );
}
