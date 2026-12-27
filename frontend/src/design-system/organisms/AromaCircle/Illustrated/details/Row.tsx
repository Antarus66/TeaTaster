import { AromaTree, type Aroma } from '@/shared/models/wheel';
import { gilt } from '@/design-system/organisms/AromaCircle/Illustrated/art/geometry';
import type { Family, Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import { Choice } from '@/design-system/organisms/AromaCircle/Illustrated/details/Choice';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

type RowProps = {
  node: Aroma | AromaTree;
  plate: Plate;
  family: Family;
  x: number;
  y: number;
  width: number;
  gap: number;
  size: number;
  flip?: boolean;
  fold?: boolean;
};
export function Row({ node, plate, family, x, y, width, gap, size, flip, fold }: RowProps) {
  const category = node instanceof AromaTree;
  const label = node.label(plate.language);
  const transform = `translate(${x} ${y}) rotate(${flip ? 180 : 0})`;
  const font = category ? size * 0.82 : size;
  const text = (
    <text
      dominantBaseline="central"
      textAnchor="middle"
      fontSize={font}
      textLength={label.length * font * 0.57 > width - 6 ? Math.max(1, width - 6) : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {category ? label.toUpperCase() : label}
    </text>
  );

  if (category) {
    return (
      <g
        transform={transform}
        data-category={node.id}
        role="img"
        aria-label={label}
        fill={gilt}
        fontWeight="700"
      >
        {text}
      </g>
    );
  }

  const h = gap * 0.47;
  return (
    <Choice plate={plate} family={family} node={node} transform={transform}>
      {fold ? (
        <path
          className={s.hit}
          d={`M${-width / 2} 0 l${h} ${-h} H${width / 2 - h} l${h} ${h} -${h} ${h} H${-width / 2 + h}Z`}
        />
      ) : (
        <rect className={s.hit} x={-width / 2} y={-h} width={width} height={h * 2} rx={h} />
      )}
      {text}
    </Choice>
  );
}
