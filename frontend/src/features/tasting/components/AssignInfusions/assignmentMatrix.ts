import type { Draft } from '@/features/tasting/models/draft';
import { maxInfusions } from '@/shared/constants/tasting';
import { locale } from '@/shared/i18n/format';
import type { Aroma } from '@/shared/models/wheel';

const rangeSize = 5;

function columnState(selected: number, total: number): 'none' | 'mixed' | 'all' {
  if (!selected) return 'none';

  return selected === total ? 'all' : 'mixed';
}

export function assignmentSummary(
  aromas: Aroma[],
  picks: Draft['picks'],
  language: string,
  start: number,
) {
  // Resumed drafts can contain earlier assignments outside the editable rows.
  const rows = aromas
    .filter(({ id }) => picks[id])
    .sort(
      (a, b) =>
        a.label(language).localeCompare(b.label(language), locale(language)) ||
        a.id.localeCompare(b.id),
    );
  const incomplete = rows.some(({ id }) => !picks[id].length);
  const occupied = Array<boolean>(Math.ceil(maxInfusions / rangeSize)).fill(false);
  const counts = Array<number>(maxInfusions + 1).fill(0);

  for (const { id } of rows) {
    for (const n of picks[id]) {
      occupied[Math.floor((n - 1) / rangeSize)] = true;
      counts[n]++;
    }
  }

  const numbers = Array.from({ length: rangeSize }, (_, i) => start + i + 1);
  const columns = numbers.map((number) => ({
    number,
    selected: counts[number],
    state: columnState(counts[number], rows.length),
  }));

  return { rows, numbers, columns, occupied, incomplete };
}

export function setInfusion(
  picks: Draft['picks'],
  ids: string[],
  number: number,
  checked: boolean,
): Draft['picks'] {
  const next = { ...picks };

  for (const id of ids) {
    const values = picks[id];

    if (!values || values.includes(number) === checked) continue;

    next[id] = checked
      ? [...values, number].sort((a, b) => a - b)
      : values.filter((value) => value !== number);
  }

  return next;
}
