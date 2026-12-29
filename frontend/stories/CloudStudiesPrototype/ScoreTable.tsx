import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ProfileAroma, ProfileNumber, Select } from '@/design-system';
import { occurrenceLabel } from '@/design-system/labels/profile';
import type { ProfileGroup } from '@/shared/types/profile';
import type { Intensity } from '@/shared/types/tasting';
import { byId, labels } from '@stories/CloudStudiesPrototype/model';
import s from '@stories/CloudStudiesPrototype/Studio.module.css';

const scores: Intensity[] = [1, 2, 3, 4, 5];
const options = scores.map((n) => (
  <option key={n} value={n}>
    {n}
  </option>
));

type TableProps = {
  groups: readonly ProfileGroup[];
  rows: string[];
  selected?: string;
  number?: number;
  choose: (n: number) => void;
  trace: (id: string) => void;
  edit: (g: ProfileGroup, id: string, value?: Intensity) => void;
};

export function ScoreTable({ groups, rows, edit, number, selected, choose, trace }: TableProps) {
  const { t, i18n } = useTranslation();
  const copy = labels(i18n.language);
  const columns = groups.map(({ number: n }) => {
    if (!n) return null;

    const isolate = () => choose(n);
    return (
      <th key={n} scope="col">
        <ProfileNumber
          number={n}
          label={t('ui.infusion', { number: n })}
          active={number === n}
          onClick={isolate}
        />
      </th>
    );
  });
  const body = rows.map((id) => {
    const note = byId.get(id)!;
    const name = note.label(i18n.language);
    const pigment = note.getColor();
    const follow = () => trace(id);
    const cells = groups.map((g) => {
      const level = g.intensities?.[id];
      const label = level
        ? occurrenceLabel(t, name, g.number, level)
        : name + ' · ' + t('ui.infusion', { number: g.number }) + ' · ' + copy.add;
      const change = (e: ChangeEvent<HTMLSelectElement>) =>
        edit(
          g,
          id,
          scores.find((n) => String(n) === e.currentTarget.value),
        );
      const muted = Boolean((selected && selected !== id) || (number && number !== g.number));
      const backgroundColor = level
        ? 'color-mix(in srgb,' + pigment + ' 77%,var(--tt-color-panel))'
        : undefined;
      return (
        <td key={g.number} data-muted={muted || undefined}>
          <Select
            className={s.score}
            aria-label={label}
            title={label}
            value={level ?? ''}
            data-score={id}
            data-infusion={g.number}
            style={{ backgroundColor }}
            onChange={change}
          >
            <option value="">{level ? copy.remove : '·'}</option>
            {options}
          </Select>
        </td>
      );
    });
    return (
      <tr key={id}>
        <th scope="row">
          <ProfileAroma label={name} color={pigment} active={id === selected} onClick={follow} />
        </th>
        {cells}
      </tr>
    );
  });
  return (
    <div className={s.matrix}>
      <table aria-label={t('profile.panel')}>
        <thead>
          <tr>
            <th scope="col">{t('ui.reviewTitle')}</th>
            {columns}
          </tr>
        </thead>
        <tbody>{body}</tbody>
      </table>
    </div>
  );
}
