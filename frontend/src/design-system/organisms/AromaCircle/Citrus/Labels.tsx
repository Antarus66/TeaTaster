import { Fragment } from 'react';
import { ArcLabel } from '@/design-system';

const rad = Math.PI / 180;
type Label = { label: string; radius: number; angle: number };
type Caption = Label & { span: number; compact: boolean };
type Word = Label & { size: number; room: number; centered?: boolean; bold: boolean };

export function FamilyName({ label, angle, radius, span, compact }: Caption) {
  const reverse = Math.cos(angle * rad) < 0;
  const size = compact ? 32 : 19;
  const tight = label.length * size * 0.5 > span * rad * radius - 16;
  const lines = tight && label.includes(' ') ? label.split(' ') : [label];
  const fontSize = tight && lines.length === 1 ? size * 0.89 : size;

  return lines.map((line, i) => {
    const upper = line.toUpperCase();
    const r = radius + ((lines.length - 1) / 2 - i) * size * (reverse ? -1.08 : 1.08);
    const length = Math.min(
      (span - (compact ? 1 : 0)) * rad * r - 18,
      upper.length * fontSize * 0.62,
    );

    return (
      <Fragment key={i}>
        {i > 0 && ' '}
        <ArcLabel
          label={upper}
          radius={r}
          size={fontSize}
          length={Math.max(1, length)}
          reverse={reverse}
          weight={400}
        />
      </Fragment>
    );
  });
}

function letterWidth(letter: string) {
  if ('iíltfrjI .'.includes(letter)) return 0.31;

  if ('MWmwШЩЮЖФшщюж'.includes(letter)) return 0.85;

  return letter.toUpperCase() === letter ? 0.65 : 0.55;
}

export function Radial({ label, angle, radius, room, size, centered, bold }: Word) {
  const flip = Math.sin(angle * rad) < -0.0001;
  const estimate = [...label].reduce((n, letter) => n + letterWidth(letter), 0);
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor={centered ? 'middle' : flip ? 'start' : 'end'}
      pointerEvents="none"
      fontWeight={bold ? 700 : 450}
      fontSize={size}
      textLength={estimate * size > room ? room : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {label}
    </text>
  );
}
