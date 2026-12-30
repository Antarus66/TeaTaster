import { useId, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { AromaTree } from '@/shared/models/wheel';
import type { Plate, Family } from '@/design-system/wheels/rendering/Illustrated/families';
import { paper, polar, rad, soot } from '@/design-system/wheels/rendering/Illustrated/art/geometry';
import { lane, stream } from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/geometry';
import s from '@/design-system/wheels/designs/InkCurrents/wheel/Currents/Currents.module.css';

export type InkBands = { open?: (group: AromaTree) => void };

type BandProps = InkBands & {
  plate: Plate;
  group: AromaTree;
  angle: number;
  span: number;
};

function Band({ plate, group, angle, span, open }: BandProps) {
  const { t } = useTranslation();
  const id = useId();
  const label = group.label(plate.language);
  const marked = open && group.children.some((leaf) => plate.selected.includes(leaf.id));
  const radius = open ? 419 : 233;
  const limit = open ? 248 : 116;
  const size = open ? 34 : 17.5;
  const reverse = Math.sin((angle - 7) * rad) < 0;
  const letters = 'M' + stream(angle, open ? 160 : 126, radius - 6, reverse);
  const path = lane(angle, span * 0.478, 117, radius);
  const [x, y] = polar(angle, 406);

  const activate = () => open?.(group);
  function press(event: KeyboardEvent<SVGGElement>) {
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();

    if (!event.repeat) activate();
  }

  return (
    <g
      className={s.band}
      data-category={group.id}
      data-first-aroma={group.children[0].id}
      role={open ? 'button' : 'img'}
      aria-label={marked ? t('ui.selected', { label }) : label}
      aria-haspopup={open ? 'dialog' : undefined}
      tabIndex={open ? 0 : undefined}
      onClick={open && activate}
      onKeyDown={open && press}
    >
      <path d={path} fill={paper} />
      <path d={path} fill={group.getColor()} fillOpacity={open ? 0.58 : 0.36} />
      <defs>
        <path id={id} d={letters} />
      </defs>
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        textLength={label.length * size * 0.53 > limit ? limit : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        <textPath href={'#' + id} startOffset="50%">
          {label}
        </textPath>
      </text>
      {marked && <circle cx={x} cy={y} r={7} fill={soot} />}
    </g>
  );
}

function familyBands(family: Family, plate: Plate, open: InkBands['open']) {
  const span = family.spread * 0.96;
  const step = span / family.leaves.length;
  const start = family.angle - span / 2;
  const groups = family.rows.filter((node) => node instanceof AromaTree);
  const bands = groups.map((group, index) => {
    const first = family.leaves.findIndex((leaf) => leaf.parent === group);
    const edge = start + first * step;
    const width = group.children.length * step;
    return (
      <g key={group.id}>
        <Band group={group} plate={plate} angle={edge + width / 2} span={width} open={open} />
        {!open && index > 0 && (
          <polyline
            points={stream(edge, 234, 421)}
            fill="none"
            stroke={soot}
            strokeOpacity={0.28}
            strokeWidth={1.2}
            pointerEvents="none"
          />
        )}
      </g>
    );
  });
  return <g key={family.node.id}>{bands}</g>;
}

export function Bands({ plate, open }: InkBands & { plate: Plate }) {
  const bands = plate.families.map((family) => familyBands(family, plate, open));
  return <g data-ink-bands={open ? 'compact' : 'detail'}>{bands}</g>;
}
