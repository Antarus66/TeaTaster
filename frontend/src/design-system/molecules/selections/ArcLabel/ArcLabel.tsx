import React, { useId } from 'react';

type Props = {
  label: string;
  radius: number;
  reverse: boolean;
  rotation?: number;
  length: number;
  size: number;
  weight: number;
};

export function ArcLabel({ label, radius, reverse, rotation, length, size, weight }: Props) {
  const id = useId();
  // Trace the same upper semicircle in either direction, keeping glyph order intact.
  const start = reverse ? radius : -radius;

  return (
    <>
      <defs>
        <path id={id} d={`M${start},0 A${radius},${radius} 0 0 ${reverse ? 0 : 1} ${-start},0`} />
      </defs>
      <text
        transform={rotation === undefined ? undefined : `rotate(${rotation})`}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight={weight}
        textLength={length}
        lengthAdjust="spacingAndGlyphs"
        pointerEvents="none"
      >
        <textPath href={`#${id}`} startOffset="50%">
          {label}
        </textPath>
      </text>
    </>
  );
}
