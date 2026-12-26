import { useTranslation } from 'react-i18next';

import { ProfileAroma, ProfileNumber } from '@/design-system';
import { occurrenceLabel } from '@/design-system/labels/profile';
import type { Rows } from '@/design-system/organisms/ProfilePanel/useReveal';

import s from '@/design-system/organisms/ProfilePanel/ProfilePanel.module.css';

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
