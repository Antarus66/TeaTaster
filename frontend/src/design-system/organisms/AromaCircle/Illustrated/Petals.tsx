import { AromaTree } from '@/shared/models/wheel';
import type { Family, Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import { Frame } from '@/design-system/organisms/AromaCircle/Illustrated/art/Frame';
import { Blossom } from '@/design-system/organisms/AromaCircle/Illustrated/art/Blossom';
import { Motif } from '@/design-system/organisms/AromaCircle/Illustrated/art/Motif';
import {
  gilt,
  paper,
  rad,
  soot,
} from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import { Caption } from '@/design-system/organisms/AromaCircle/Illustrated/details/Caption';
import { Beads } from '@/design-system/organisms/AromaCircle/Illustrated/details/Beads';
import { Row } from '@/design-system/organisms/AromaCircle/Illustrated/details/Row';
import { Inner } from '@/design-system/organisms/AromaCircle/Illustrated/details/Inner';

// Adapt the illustrated petal and its sepal to the contents of each family.
function Petal({
  plate,
  family,
  angle,
  spread,
  open,
}: {
  plate: Plate;
  family: Family;
  angle: number;
  spread: number;
  open: boolean;
}) {
  const { node, rows, color } = family;
  const label = node.label(plate.language);
  const flip = Math.cos(angle * rad) < 0;
  const half = (Math.min(spread, 82) * rad) / 2;
  const scale = Math.sin(half) / Math.sin(rad * 15);
  const marks = rows.length;
  const columns = marks > 12 ? 2 : 1;
  const height = Math.ceil(marks / columns);
  const gap = Math.min(22, 145 / height);
  const active = family.leaves.some((leaf) => plate.selected.includes(leaf.id));
  const petal =
    'M0-108 C-48-134-76-279-88-344 C-95-409-28-431 0-466 C28-431 95-409 88-344 C76-279 48-134 0-108Z';
  const width = 2 * Math.sin(half) * 338;
  const name =
    node instanceof AromaTree ? { 'data-category': node.id, role: 'img', 'aria-label': label } : {};
  const choices =
    !open &&
    rows.map((row, index) => {
      const column = Math.floor(index / height);
      const pos = index % height;
      const y = flip ? height - 1 - pos : pos;
      const radius = 254 + gap * ((height - 1) / 2 - y);
      const w = Math.min(scale * 158, 2 * Math.tan(half) * radius * 0.89) / columns;
      const offset = (column - (columns - 1) / 2) * w;
      return (
        <Row
          key={row.id}
          plate={plate}
          family={family}
          node={row}
          flip={flip}
          gap={gap}
          size={Math.min(16.5, gap * 0.86)}
          x={flip ? -offset : offset}
          y={-radius}
          width={w - 1}
        />
      );
    });
  return (
    <g transform={`rotate(${angle})`}>
      <g {...name}>
        <g transform={`scale(${scale} 1)`} stroke={soot}>
          <path d={petal} fill={paper} />
          <path
            d={petal}
            fill={color}
            fillOpacity={active ? 0.76 : 0.5}
            strokeWidth={active ? 2.3 : 1.1}
          />
          <path
            d={petal}
            fill="none"
            transform="translate(0 -14) scale(.93 .945)"
            strokeWidth=".8"
          />
          <path
            d="M-88 -344Q0-361 88-344C95-409 28-431 0-466C-28-431 -95-409-88-344"
            fill={color}
            opacity=".58"
          />
          <path d="M-80 -348Q0-365 80-348 M-65-392Q0-401 65-392" fill="none" />
        </g>
        <g transform={`translate(0 -419) rotate(${flip ? 180 : 0})`}>
          <Motif id={family.motif} size={Math.min(width * 0.4, 48)} />
        </g>
        <Caption
          label={label}
          angle={angle}
          r={open ? 383 : 376}
          width={width * 0.82}
          size={open ? 20 : 23}
        />
        <Beads family={family} plate={plate} r={346} spread={Math.min(spread * 0.8, 25 * scale)} />
      </g>
      {choices}
    </g>
  );
}

export function Petals({ plate, open = false }: { plate: Plate; open?: boolean }) {
  // Give narrow families enough room for names and larger ones more than one text column.
  const weights = plate.families.map((f) => 6 + f.rows.length);
  const total = weights.reduce((sum, n) => sum + n, 0);
  const petals = plate.families.map((family, index) => {
    const spread = open ? family.spread : (weights[index] * 360) / total;
    const start = (weights.slice(0, index).reduce((sum, n) => sum + n, 0) * 360) / total;
    const angle = open ? family.angle : start + spread / 2;
    return { family, spread, angle };
  });
  const sepals = petals.map(({ family, angle, spread }) => (
    <g key={family.node.id} transform={`rotate(${angle + spread / 2})`} stroke={soot}>
      <path d="M0-204 Q-95-380 0-451 Q95-380 0-204Z" fill={family.color} fillOpacity=".42" />
      <path
        d="M0-291V-445 M0-407Q-22-416-20-425 M0-407Q22-416 20-425 M0-396Q-24-402-29-413 M0-396Q24-402 29-413"
        fill="none"
      />
      <circle cy="-432" r="4.5" fill={soot} />
    </g>
  ));
  const blades = petals.map((item) => (
    <Petal key={item.family.node.id} plate={plate} open={open} {...item} />
  ));
  return (
    <>
      <Frame />
      {sepals}
      {blades}
      {!open && (
        <>
          <Inner plate={plate} shape="petal" />
          <circle r="109" fill={paper} stroke={gilt} />
          <Frame radius={106} />
          <g transform="scale(.82)">
            <Blossom />
          </g>
        </>
      )}
    </>
  );
}
