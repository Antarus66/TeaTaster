import { rimLines } from '@/shared/models/wheel';
import { Fragment } from 'react';
import { ArcLabel } from '@/design-system';

const rad = Math.PI / 180;
type Label = { label: string; radius: number; angle: number };
type Caption = Label & { span: number; compact: boolean };

export function FamilyName({ label, angle, radius, span, compact }: Caption) {
  const reverse = Math.cos(angle * rad) < 0;
  const size = compact ? 32 : 19;
  const tight = label.length * size * 0.5 > span * rad * radius - 16;
  const lines = rimLines(label, tight);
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
