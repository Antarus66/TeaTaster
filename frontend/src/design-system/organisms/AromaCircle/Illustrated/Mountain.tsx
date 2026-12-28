import { memo, useId, useState, type KeyboardEvent } from 'react';
import { mix } from '@/shared/models/profile';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';
import {
  arc,
  fanGeometry,
  gilt,
  paper,
  polar,
  rad,
  seal,
  sector,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { Frame } from '@/design-system/organisms/AromaCircle/Illustrated/art/Frame';
import { Motif } from '@/design-system/organisms/AromaCircle/Illustrated/art/Motif';
import { River } from '@/design-system/organisms/AromaCircle/Illustrated/art/River';
import { Tassel } from '@/design-system/organisms/AromaCircle/Illustrated/art/Tassel';
import { Beads } from '@/design-system/organisms/AromaCircle/Illustrated/details/Beads';
import { Caption } from '@/design-system/organisms/AromaCircle/Illustrated/details/Caption';
import { Row } from '@/design-system/organisms/AromaCircle/Illustrated/details/Row';
import type { Plate, Family } from '@/design-system/organisms/AromaCircle/Illustrated/families';

const List = memo(function List({ plate, family }: { plate: Plate; family: Family }) {
  const height = Math.ceil(family.rows.length / 2);
  const gap = Math.min(40, 208 / height);
  const label = family.node.label(plate.language);
  const size = Math.min(25, gap * 0.84);
  const rows = family.rows.map((row, index) => {
    const y = 113 + gap * (0.5 + (index % height));
    const width = Math.min(229, 2 * (Math.sqrt(461 ** 2 - (y + 43) ** 2) - 160));
    return (
      <Row
        key={row.id}
        plate={plate}
        family={family}
        node={row}
        fold
        x={index < height ? -160 : 160}
        y={y}
        width={width}
        gap={gap}
        size={size}
      />
    );
  });
  return (
    <g>
      <text
        y="83"
        textAnchor="middle"
        fontSize="27"
        textLength={label.length > 18 ? 328 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {label.toUpperCase()}
      </text>
      <path
        d="M-300 111H-53M53 111H300M-247 321H-53M53 321H247"
        stroke={gilt}
        fill="none"
        strokeWidth="1.4"
      />
      {rows}
    </g>
  );
});

type Props = { plate: Plate; opening?: number; inspectFan?: boolean };

export function Mountain({ plate, opening = 0, inspectFan = true }: Props) {
  const clip = useId();
  const open = opening === 1;
  const interactive = inspectFan && !open;
  const groups = [...plate.families, ...plate.inner];
  const [chosen, select] = useState<string>();
  const active =
    groups.find((g) => g.node.id === chosen) ??
    groups.find((g) => g.leaves.some((l) => plate.selected.includes(l.id))) ??
    groups[0];
  const { start, sweep, hinge } = fanGeometry(opening);
  const closed = fanGeometry(0);
  const fold = closed.sweep / groups.length;
  // Clear the list and tassel before the trailing edge reaches them.
  const details = Math.max(0, 1 - opening * 8);
  const panels = groups.map((family, index) => {
    const { node, leaves, color } = family;
    const label = node.label(plate.language);
    // Stay in tree order across north. Taste and character close at the
    // trailing edge because they have no slots on the measured aroma ring.
    const outer = family.ring === 'outer';

    if (open && !outer) return null;

    const angle = mix(closed.start + (index + 0.5) * fold, outer ? family.angle : 360, opening);
    const half = mix(fold, family.spread, opening) / 2;
    const count = leaves.filter((l) => plate.selected.includes(l.id)).length;
    const focus = family === active && !open;
    const emphasis = focus ? details : 0;
    const inspect = () => select(node.id);
    const press = (e: KeyboardEvent) => {
      if (!open && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        inspect();
      }
    };
    return (
      <g
        key={node.id}
        data-category={node.id}
        opacity={outer ? 1 : 1 - opening}
        role={interactive ? 'button' : 'img'}
        tabIndex={interactive ? 0 : undefined}
        transform={`rotate(${angle})`}
        onKeyDown={interactive ? press : undefined}
        onClick={interactive ? inspect : undefined}
        aria-label={label}
        aria-pressed={interactive ? focus : undefined}
      >
        <path
          d={sector(154, 475, Math.max(0.01, half - 0.04))}
          fill={color}
          fillOpacity={mix(count ? 0.77 : 0.51, 0.94, emphasis)}
          stroke={emphasis ? seal : soot}
          strokeWidth={mix(1.15, 3, emphasis)}
        />
        <path d="M-4 0L-10-154H10L4 0Z" fill={gilt} fillOpacity=".53" stroke={gilt} />
        <path
          d={`M0-475L${polar(half, 475)}L${polar(half, 154)}L0-154Z`}
          fill={soot}
          opacity=".13"
        />
        <path d="M0-155V-473" stroke={paper} strokeWidth="1.8" />
        <g transform={`translate(0 ${mix(-408, -425, opening)}) rotate(${-angle})`}>
          <Motif id={family.motif} size={Math.min(mix(64, 45, opening), half * rad * 655)} />
        </g>
        <Caption
          label={label}
          r={mix(343, 384, opening)}
          angle={angle}
          width={half * rad * 600}
          size={mix(18, 22, opening)}
        />
        <Beads plate={plate} family={family} r={mix(310, 365, opening)} spread={half * 2} />
        {count > 0 && !open && (
          <path opacity={details} d="M0-466L-6-458L0-450L6-458Z" fill={seal} stroke={paper} />
        )}
      </g>
    );
  });
  const borders = [154, 164, 453, 460, 470].map((r) => (
    <path
      key={r}
      d={arc(r, start, start + Math.min(359.99, sweep))}
      fill="none"
      stroke={gilt}
      strokeWidth={r === 460 ? 3 : 1.6}
    />
  ));
  const lists = groups.map((family) => (
    <g key={family.node.id} display={family === active ? 'inline' : 'none'}>
      <List plate={plate} family={family} />
    </g>
  ));
  return (
    <>
      {opening > 0 && (
        <g className={s.project}>
          <Frame />
        </g>
      )}
      <g transform={open ? '' : `translate(0 ${hinge})`}>
        {!open && (
          <g opacity={details}>
            <Tassel />
          </g>
        )}
        {panels}
        {!open && (
          <>
            <defs>
              <clipPath id={clip}>
                <path transform={`rotate(${start + sweep / 2})`} d={sector(165, 306, sweep / 2)} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clip})`} pointerEvents="none" opacity={0.8 * details}>
              <g transform="translate(0 -146) scale(1 1.05)">
                <River width={705} />
              </g>
            </g>
          </>
        )}
        <g pointerEvents="none">{borders}</g>
        {!open && (
          <g opacity={1 - opening}>
            <circle r="25" fill={gilt} />
            <circle r="21" fill={paper} stroke={seal} />
            <circle r="13" fill={seal} />
          </g>
        )}
        <g opacity={details} display={open ? 'none' : undefined}>
          {lists}
        </g>
      </g>
    </>
  );
}
