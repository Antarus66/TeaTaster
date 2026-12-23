import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ProfileAroma, ProfileNumber, ReadingLine } from '../../../design-system';
import { occurrenceLabel } from '../../../i18n/profile';
import type { ProfileGroup, Selection, PanelTab } from '../../../models/profile/contracts';
import s from './Panel.module.css';

type Rows = {
  groups: readonly ProfileGroup[];
  rows: readonly { id: string; label: string; color: string }[];
  selection: Selection;
  select: (selection: Selection) => void;
};

// Keep movement inside the table, accounting for the frozen row and column.
// A resize can change how many columns fit after the scene has settled.
export function useReveal(panel: PanelTab, selection: Selection, language: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tray = ref.current;
    if (!tray) return;
    function reveal() {
      const target = tray?.querySelector<HTMLElement>('[data-reveal="true"]');
      if (!tray || !target) return;
      const bounds = tray.getBoundingClientRect();
      // On short screens long tea facts can fill the entire outer scroll.
      // Reveal the tray as well, without changing browser zoom or page scroll.
      const sheet = tray.parentElement;
      if (sheet && sheet.scrollHeight > sheet.clientHeight) {
        const top = sheet.getBoundingClientRect().top + sheet.clientTop;
        if (bounds.top < top || bounds.height > sheet.clientHeight)
          sheet.scrollTop += bounds.top - top;
        else if (bounds.bottom > top + sheet.clientHeight)
          sheet.scrollTop += Math.ceil(bounds.bottom - top - sheet.clientHeight);
      }
      const viewport = tray.getBoundingClientRect();
      const cell = (target.closest('th,td') ?? target).getBoundingClientRect();
      const header = tray.querySelector('thead');
      const left = bounds.left + (header?.querySelector('th')?.offsetWidth ?? 0);
      const top = viewport.top + (header?.offsetHeight ?? 0);
      if (cell.left < left) tray.scrollLeft -= Math.ceil(left - cell.left);
      else if (cell.right > bounds.left + tray.clientWidth)
        tray.scrollLeft += Math.ceil(cell.right - bounds.left - tray.clientWidth);
      if (!target.closest('thead')) {
        if (cell.top < top || cell.height > viewport.top + tray.clientHeight - top)
          tray.scrollTop += cell.top - top;
        else if (cell.bottom > viewport.top + tray.clientHeight)
          tray.scrollTop += Math.ceil(cell.bottom - viewport.top - tray.clientHeight);
      }
    }
    const summary = tray.nextElementSibling;
    if (summary) summary.scrollTop = 0;
    // On a very short screen make the tapped cell's description visible too.
    if (selection.kind === 'cell' && panel === 'table' && tray.parentElement) {
      tray.parentElement.scrollTop = tray.parentElement.scrollHeight;
    }
    reveal();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(reveal);
    observer.observe(tray);
    // Loading the number font can reflow every preceding infusion independently
    // of the fixed-height tray. Recheck the selection after that reflow.
    if (tray.firstElementChild) observer.observe(tray.firstElementChild);
    return () => observer.disconnect();
  }, [panel, selection, language]);
  return ref;
}

export function Table({ groups, rows, selection, select, label }: Rows & { label: string }) {
  const { t } = useTranslation();
  const number = 'number' in selection ? selection.number : undefined;
  const trace = 'id' in selection ? selection.id : undefined;
  return (
    <table
      className={s.matrix}
      aria-label={label}
      style={{
        width: 'max(100%, calc(var(--name-width) + ' + groups.length + ' * var(--column-width)))',
      }}
    >
      <thead>
        <tr>
          <th scope="col">{t('ui.aroma')}</th>
          {groups.map((group) => {
            const n = group.number;
            return n ? (
              <th key={n} scope="col" data-active={n === number}>
                <ProfileNumber
                  number={n}
                  active={n === number}
                  label={t('ui.infusion', { number: n })}
                  data-reveal={selection.kind === 'group' && n === number}
                  onClick={() => select({ kind: 'group', number: n })}
                />
              </th>
            ) : (
              <td key="session" />
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, label, color }) => (
          <tr key={id} data-trace={trace === id}>
            <th scope="row">
              <ProfileAroma
                label={label}
                color={color}
                active={trace === id}
                onClick={() => select({ kind: 'aroma', id })}
              />
            </th>
            {groups.map((group) => {
              const n = group.number;
              const active = selection.kind === 'cell' && trace === id && number === n;
              return (
                <td key={n ?? 'session'} data-active={!!n && n === number}>
                  {group.picks.includes(id) && (
                    <ProfileAroma
                      variant="cell"
                      color={color}
                      active={active}
                      data-reveal={active || (selection.kind === 'aroma' && trace === id)}
                      muted={(!!number && number !== n) || (!!trace && trace !== id)}
                      label={occurrenceLabel(t, label, n, group.intensities?.[id])}
                      onClick={() => select({ kind: 'cell', id, number: n })}
                    />
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Infusions({
  groups,
  rows,
  selection,
  select,
  names,
}: Rows & { names: (group: ProfileGroup) => string }) {
  const { t } = useTranslation();
  const trace = 'id' in selection ? selection.id : undefined;
  return groups.map((group) => {
    const { number, picks, fields } = group;
    const active = 'number' in selection && selection.number === number;
    const match = !!trace && picks.includes(trace);
    const content = (
      <>
        {number && (
          <b>
            <span className={s.hidden}>{t('ui.shortInfusion')}</span> {number}
          </b>
        )}{' '}
        <span className={s.swatches} aria-hidden="true">
          {rows
            .filter((item) => picks.includes(item.id))
            .map((item) => (
              <i
                key={item.id}
                title={item.label}
                data-traced={item.id === trace}
                style={{ backgroundColor: item.color }}
              />
            ))}
        </span>
        <ReadingLine fields={[...fields]} /> <small>{names(group) || t('ui.noPicks')}</small>
      </>
    );
    return number ? (
      <Button
        key={number}
        className={s.infusion}
        aria-pressed={active}
        data-reveal={active || (match && selection.kind === 'aroma')}
        data-quiet={!!trace && !match}
        onClick={() => select({ kind: 'group', number })}
      >
        {content}
      </Button>
    ) : (
      <div key="session" className={s.session}>
        {content}
      </div>
    );
  });
}
