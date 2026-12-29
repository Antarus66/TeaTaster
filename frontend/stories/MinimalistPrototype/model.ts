import {
  families,
  type Family,
  type Group,
  type Label,
  type WheelProps,
} from '@stories/IndependentWheelPrototype/data/edition';

export type Drawing = { chart: WheelProps };
export type Portion = { angle: number; span: number };
export type Position = Portion & { family: Family; index: number };
export type Note = Portion & { group: Group; name: Label };
export type GroupPosition = Portion & { group: Group; leaves: Note[] };

export const pitch = 360 / families.length;

export function leaves(family: Family) {
  return family.groups.flatMap((group) => group.notes);
}

// Keep Floral at twelve. Allocate angles by the number of items on the denser ring.
export function positions(mode: 'notes' | 'groups' | 'equal'): Position[] {
  const counts = families.map((f) =>
    mode === 'equal' ? 1 : mode === 'groups' ? f.groups.length : leaves(f).length,
  );
  const unit = 360 / counts.reduce((sum, n) => sum + n, 0);
  const start = -(counts[0] + counts[1] + counts[2] / 2) * unit;
  return families.map((family, index) => {
    const span = counts[index] * unit;
    const angle = start + counts.slice(0, index).reduce((sum, n) => sum + n, 0) * unit + span / 2;
    return { family, index, angle, span };
  });
}

export function subdivide({ family, angle, span }: Position, uniform = false): GroupPosition[] {
  const step = span / leaves(family).length;
  return family.groups.map((group, i) => {
    const ahead = family.groups.slice(0, i).flatMap((g) => g.notes).length;
    const size = uniform ? span / family.groups.length : step * group.notes.length;
    const from = angle - span / 2 + (uniform ? i * size : ahead * step);
    const width = size / group.notes.length;
    const notes = group.notes.map((name, j) => ({
      name,
      group,
      angle: from + (j + 0.5) * width,
      span: width,
    }));
    return { group, leaves: notes, angle: from + size / 2, span: size };
  });
}

export function spread(current: Family): Position[] {
  // Each subgroup needs enough arc for its caption, even when it contains only two notes.
  const width = Math.max(132, current.groups.length * 32);
  const step = (360 - width) / (families.length - 1);
  const first = families.indexOf(current);
  return families.map((family, index) => {
    const offset = (index - first + families.length) % families.length;
    const angle = offset === 0 ? 0 : width / 2 + (offset - 0.5) * step;
    return { family, index, angle, span: offset === 0 ? width : step };
  });
}

export function rotate(angle: number) {
  return 'rotate(' + angle + ')';
}

export function arcLength(span: number, r: number) {
  return (Math.PI * span * r) / 180;
}
export function hasPick(chart: WheelProps, f: Family) {
  return (
    chart.picks.includes(f.name) ||
    f.groups.some(
      (g) => chart.picks.includes(g.name) || g.notes.some((n) => chart.picks.includes(n)),
    )
  );
}
export const ink = 'var(--tt-color-ink)';
export const sheet = 'var(--tt-color-panel)';
export const green = 'var(--tt-color-green)';
