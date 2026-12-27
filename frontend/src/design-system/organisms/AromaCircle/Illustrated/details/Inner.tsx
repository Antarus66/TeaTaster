import { ArcLabel } from '@/design-system';
import {
  gilt,
  paper,
  arc,
  polar,
  rad,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import type { Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import { Choice } from '@/design-system/organisms/AromaCircle/Illustrated/details/Choice';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

function innerMark(r: number, width: number, step: number, shape: 'petal' | 'current') {
  const h = step * 0.4;
  const end = step * 0.5;
  const low = r - width * 0.425;
  const high = r + width * 0.425;
  const forward = shape === 'petal' ? r : high;
  const back = shape === 'petal' ? r : low;
  return (
    arc(high, -h, h) +
    ' Q' +
    polar(end, forward) +
    ' ' +
    polar(h, low) +
    ' A' +
    low +
    ' ' +
    low +
    ' 0 0 0 ' +
    polar(-h, low) +
    ' Q' +
    polar(-end, back) +
    ' ' +
    polar(-h, high) +
    'Z'
  );
}

export function Inner({ plate, shape }: { plate: Plate; shape: 'petal' | 'current' }) {
  const count = plate.inner.length;
  const rings = plate.inner.map((family, j) => {
    const ringWidth = 68 / count;
    const r = 177 - ringWidth * (j + 0.5);
    const step = 360 / family.leaves.length;
    const choices = family.leaves.map((leaf, index) => {
      const angle = step * (index + 0.5);
      const label = leaf.label(plate.language);
      return (
        <Choice
          key={leaf.id}
          node={leaf}
          family={family}
          plate={plate}
          transform={`rotate(${angle})`}
        >
          <path className={s.hit} d={innerMark(r, ringWidth, step, shape)} />
          <ArcLabel
            label={label}
            radius={r}
            reverse={Math.cos(angle * rad) < 0}
            length={Math.min(step * rad * r * 0.85, label.length * 8.3)}
            size={Math.min(16, ringWidth * 0.7)}
            weight={plate.selected.includes(leaf.id) ? 700 : 450}
          />
        </Choice>
      );
    });
    return (
      <g key={family.node.id} role="group" aria-label={family.node.label(plate.language)}>
        <circle r={r + ringWidth / 2} stroke={gilt} fill={paper} strokeWidth="1.2" />
        {choices}
      </g>
    );
  });
  return <g>{rings}</g>;
}
