import { paper, soot } from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import type { Family, Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';

export function Beads({
  family,
  plate,
  r,
  spread,
}: {
  family: Family;
  plate: Plate;
  r: number;
  spread: number;
}) {
  const step = spread / family.leaves.length;
  const marks = family.leaves.map((node, index) => {
    const chosen = plate.selected.includes(node.id);
    return (
      <circle
        key={node.id}
        data-bead={node.id}
        transform={`rotate(${(index + 0.5) * step - spread / 2})`}
        cy={-r}
        r={chosen ? 5.8 : 2.4}
        fill={chosen ? soot : paper}
        stroke={chosen ? paper : soot}
        strokeWidth={chosen ? 1.6 : 0.8}
      />
    );
  });
  return (
    <g pointerEvents="none" aria-hidden="true">
      {marks}
    </g>
  );
}
