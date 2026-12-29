import { rimLines } from '@/shared/models/wheel';
import { Fragment } from 'react';

import { ArcLabel } from '@/design-system';
import type { Wedge } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';

const radians = Math.PI / 180;

type HeadingProps = {
  position: Wedge;
  radius: number;
  compact: boolean;
  label: string;
};

export function Heading({ position, radius, compact, label }: HeadingProps) {
  const span = (position.span - 1) * radians;
  const tight = compact && label.length * 16 > span * radius - 18;
  const size = tight ? 28 : compact ? 32 : 21.5;
  const reverse = Math.cos(position.angle * radians) < 0;
  const lines = rimLines(label, tight);

  return lines.map((line, index) => {
    const arc = radius + (lines.length - 1 - index * 2) * (reverse ? -16 : 16);
    const text = line.toUpperCase();
    return (
      <Fragment key={index}>
        {index > 0 && ' '}
        <ArcLabel
          label={text}
          radius={arc}
          size={size}
          length={Math.min(span * arc - 18, text.length * size * 0.62)}
          reverse={reverse}
          weight={400}
        />
      </Fragment>
    );
  });
}
