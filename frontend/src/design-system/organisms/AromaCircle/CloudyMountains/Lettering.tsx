import { ArcLabel } from '@/design-system';
import type { Wedge } from '@/design-system/organisms/AromaCircle/Flowing/types';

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
  const lines = tight && label.split(' ').length === 2 ? label.split(' ') : [label];

  return lines.map((line, index) => {
    const arc = radius + (lines.length - 1 - index * 2) * (reverse ? -16 : 16);
    const text = line.toUpperCase();
    return (
      <ArcLabel
        key={index}
        label={text}
        radius={arc}
        size={size}
        length={Math.min(span * arc - 18, text.length * size * 0.62)}
        reverse={reverse}
        weight={400}
      />
    );
  });
}

function letterWidth(letter: string) {
  if ('iíltfrjI .'.includes(letter)) return 0.31;

  if ('MWmwШЩЮЖФшщюж'.includes(letter)) return 0.85;

  return letter.toUpperCase() === letter ? 0.65 : 0.55;
}

type WordProps = {
  angle: number;
  radius: number;
  label: string;
  size: number;
  space: number;
  active: boolean;
  centered?: boolean;
};

export function Word({ angle, radius, label, size, space, active, centered }: WordProps) {
  const flip = Math.sin(angle * radians) < -0.0001;
  const width = [...label].reduce((total, letter) => total + letterWidth(letter), 0);
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor={centered ? 'middle' : flip ? 'start' : 'end'}
      fontWeight={active ? 700 : 450}
      fontSize={size}
      textLength={width * size > space ? space : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}
