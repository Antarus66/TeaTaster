import { memo, useId, useState, type KeyboardEvent } from 'react';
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

type Props = { plate: Plate; open?: boolean; opening?: number };

export function Mountain({ plate, open = false, opening = 0 }: Props) {
  const clip = useId();
  const groups = open ? plate.families : [...plate.families, ...plate.inner];
  const [chosen, select] = useState<string>();
  const active =
    groups.find((g) => g.node.id === chosen) ??
    groups.find((g) => g.leaves.some((l) => plate.selected.includes(l.id))) ??
    groups[0];
  // The wheel includes taste and character folds. Both edges meet below the
  // hinge before the measured profile takes over with its own unequal sectors.
  const { halfSweep, hinge } = fanGeometry(open ? 1 : opening);
  const spread = (2 * halfSweep) / groups.length;
  const details = Math.max(0, 1 - opening * 2);
  const panels = groups.map((family, index) => {
    const { node, leaves, color } = family;
    const label = node.label(plate.language);
    const angle = open ? family.angle : (index + 0.5) * spread - halfSweep;
    const half = (open ? family.spread : spread) / 2;
    const count = leaves.filter((l) => plate.selected.includes(l.id)).length;
    const focus = family === active && !open;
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
        role={open ? 'img' : 'button'}
        tabIndex={open ? undefined : 0}
        transform={`rotate(${angle})`}
        onKeyDown={press}
        onClick={inspect}
        aria-label={label}
        aria-pressed={open ? undefined : focus}
      >
        <path
          d={sector(154, 475, Math.max(0.01, half - 0.04))}
          fill={color}
          fillOpacity={focus ? 0.94 : count ? 0.77 : 0.51}
          stroke={focus ? seal : soot}
          strokeWidth={focus ? 3 : 1.15}
        />
        <path d="M-4 0L-10-154H10L4 0Z" fill={gilt} fillOpacity=".53" stroke={gilt} />
        <path
          d={`M0-475L${polar(half, 475)}L${polar(half, 154)}L0-154Z`}
          fill={soot}
          opacity=".13"
        />
        <path d="M0-155V-473" stroke={paper} strokeWidth="1.8" />
        <g
          opacity={1 - opening ** 3}
          transform={`translate(0 ${open ? -425 : -408}) rotate(${-angle})`}
        >
          <Motif id={family.motif} size={Math.min(open ? 45 : 64, half * rad * 655)} />
        </g>
        <g opacity={1 - opening}>
          <Caption
            label={label}
            r={open ? 384 : 343}
            angle={open ? angle : 0}
            width={half * rad * 600}
            size={open ? 22 : 18}
          />
          <Beads plate={plate} family={family} r={open ? 365 : 310} spread={half * 2} />
          {count > 0 && !open && <path d="M0-466L-6-458L0-450L6-458Z" fill={seal} stroke={paper} />}
        </g>
      </g>
    );
  });
  const borders = [154, 164, 453, 460, 470].map((r) => (
    <path
      key={r}
      d={arc(r, -halfSweep, Math.min(179.99, halfSweep))}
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
      {open && <Frame />}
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
                <path d={sector(165, 306, 96)} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clip})`} pointerEvents="none" opacity={0.8 * (1 - opening)}>
              <g transform="translate(0 -146) scale(1 1.05)">
                <River width={705} />
              </g>
            </g>
          </>
        )}
        <g pointerEvents="none">{borders}</g>
        {!open && (
          <>
            <circle r="25" fill={gilt} />
            <circle r="21" fill={paper} stroke={seal} />
            <circle r="13" fill={seal} />
            <g opacity={details}>{lists}</g>
          </>
        )}
      </g>
    </>
  );
}
