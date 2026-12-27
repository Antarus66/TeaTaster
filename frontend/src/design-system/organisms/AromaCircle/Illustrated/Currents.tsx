import { useId } from 'react';
import { AromaTree } from '@/shared/models/wheel';
import {
  arc,
  gilt,
  paper,
  polar,
  rad,
  series,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { Frame } from '@/design-system/organisms/AromaCircle/Illustrated/art/Frame';
import { River } from '@/design-system/organisms/AromaCircle/Illustrated/art/River';
import { Beads } from '@/design-system/organisms/AromaCircle/Illustrated/details/Beads';
import { Caption } from '@/design-system/organisms/AromaCircle/Illustrated/details/Caption';
import { Choice } from '@/design-system/organisms/AromaCircle/Illustrated/details/Choice';
import { Inner } from '@/design-system/organisms/AromaCircle/Illustrated/details/Inner';
import type { Plate, Family } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

function stream(offset: number, inner: number, outer: number, reverse = false) {
  const points = series(37).map((i) => {
    const r = inner + ((outer - inner) * i) / 36;
    return polar(offset + 46 * ((425 - r) / 300) ** 2, r);
  });
  return (reverse ? points.reverse() : points).join(' ');
}
function lane(offset: number, half: number, inside: number, outside: number) {
  return (
    'M' +
    stream(offset - half, inside, outside) +
    ' L' +
    stream(offset + half, inside, outside, true) +
    ' Z'
  );
}

function Current({ plate, family, open }: { plate: Plate; family: Family; open: boolean }) {
  const prefix = useId();
  const { node, color, angle, spread, leaves } = family;
  const label = node.label(plate.language);
  const half = spread * 0.48;
  const step = (half * 2) / leaves.length;
  const active = leaves.some((n) => plate.selected.includes(n.id));
  const reverse = Math.sin((angle + 8) * rad) < 0;
  const groups = family.rows.filter((n) => n instanceof AromaTree);
  const fields = leaves.map((leaf, index) => {
    const mid = (index + 0.5) * step - half;
    const path = prefix + '-' + index;
    const value = leaf.label(plate.language);
    const font = Math.min(14, step * 4.12);
    return (
      <Choice key={leaf.id} plate={plate} family={family} node={leaf}>
        <path className={s.hit} d={lane(mid, step * 0.475, 234, 417)} />
        <defs>
          <path id={path} d={'M' + stream(mid, 256, 413, reverse)} />
        </defs>
        <text
          fontSize={font}
          textLength={Math.min(152, value.length * font * 0.53)}
          dominantBaseline="central"
          textAnchor="middle"
          lengthAdjust="spacingAndGlyphs"
        >
          <textPath href={'#' + path} startOffset="50%">
            {value}
          </textPath>
        </text>
      </Choice>
    );
  });
  const name =
    node instanceof AromaTree ? { 'data-category': node.id, role: 'img', 'aria-label': label } : {};
  const strokes = series(17).map((i) => (
    <polyline
      key={i}
      points={stream(
        ((i - 8) * half) / 8,
        177,
        open ? 373 + 35 * Math.cos(i * 0.3) : 202 + 27 * Math.cos(i * 2),
      )}
      strokeWidth={0.85 + (i % 3)}
    />
  ));
  const subgroups =
    !open &&
    groups.map((group) => {
      const children = group.leaves();
      const first = leaves.indexOf(children[0]);
      const delta = (first + children.length / 2) * step - half + 22;
      return (
        <g
          key={group.id}
          transform={`rotate(${delta})`}
          data-category={group.id}
          role="img"
          aria-label={group.label(plate.language)}
        >
          <Caption
            angle={angle + delta}
            label={group.label(plate.language)}
            size={12}
            width={step * children.length * rad * 209}
            r={217}
          />
        </g>
      );
    });
  return (
    <g transform={`rotate(${angle})`}>
      <g {...name}>
        <path
          d={
            'M' +
            stream(-half, 176, 423) +
            ` A423 423 0 ${half > 90 ? 1 : 0} 1 ` +
            polar(half, 423) +
            ' L' +
            stream(half, 176, 423, true) +
            'Z'
          }
          fill={color}
          fillOpacity={active ? 0.85 : 0.59}
        />
        <g fill="none" stroke={soot} opacity=".5">
          {strokes}
        </g>
        <polyline points={stream(-half, 178, 420)} stroke={soot} fill="none" strokeWidth="1.8" />
        <path d={arc(423, -half, half)} stroke={soot} strokeWidth="3" fill="none" />
        <Caption angle={angle} label={label} size={24} r={449} width={half * rad * 850} />
        <Beads family={family} plate={plate} spread={2 * half} r={423} />
      </g>
      {!open && fields}
      {subgroups}
    </g>
  );
}

export function Currents({ plate, open = false }: { plate: Plate; open?: boolean }) {
  const clip = useId();
  const streams = plate.families.map((f) => (
    <Current key={f.node.id} plate={plate} family={f} open={open} />
  ));
  return (
    <>
      <Frame />
      {streams}
      {!open && (
        <>
          <Inner plate={plate} shape="current" />
          <defs>
            <clipPath id={clip}>
              <circle r="109" />
            </clipPath>
          </defs>
          <circle r="109" fill={paper} />
          <g clipPath={`url(#${clip})`}>
            <River width={421} />
          </g>
          <circle r="109" stroke={gilt} strokeWidth="2" fill="none" />
        </>
      )}
    </>
  );
}
