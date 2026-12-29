import { useTranslation } from 'react-i18next';

import {
  Label,
  RadialText,
  Segment,
  Wash,
  pigment,
  point,
  sector,
  type DialProps,
} from '@stories/InkWheelPrototype/drawing';
import styles from '@stories/InkWheelPrototype/InkWheel.module.css';

export function Chart({ families, active, small, chosen, pick, strength }: DialProps) {
  const { i18n } = useTranslation();
  const groups = small && active ? [active] : families;
  const weight = groups.map((group) => Math.max(5.5, group.leaves().length) + 0.72);
  const angleUnit = 360 / weight.reduce((a, b) => a + b, 0);
  const inner = small ? 170 : 191;
  const boundary = small ? 174 : 238;

  const sections = groups.map((family, index) => {
    const from = weight.slice(0, index).reduce((a, b) => a + b, 0) * angleUnit;
    const span = small ? 359.96 : weight[index] * angleUnit;
    const end = from + span;
    const ink = pigment(family);
    const caption = family.label(i18n.language);
    const leaves = family.leaves();
    const gap = small ? 0 : 0.68;
    const slice = (span - 2 * gap) / leaves.length;
    const middle = (from + end) / 2;
    const words = caption.split(/\s+(?:\/\s+)?/);
    const lines =
      words.length > 1 && caption.length > span * 0.45
        ? [words.slice(0, -1).join(' '), words.at(-1) ?? '']
        : [caption];
    const labelSize = Math.min(16, (6.15 * span) / Math.max(...lines.map((line) => line.length)));
    const direction = Math.cos((middle * Math.PI) / 180) >= -0.01 ? 1 : -1;
    const labels = lines.map((text, row) => (
      <Label
        key={text}
        text={text}
        angle={middle}
        radius={214 + (lines.length === 1 ? 0 : direction * (row === 0 ? 9 : -9))}
        span={span}
        font={labelSize}
      />
    ));
    const notes = leaves.map((leaf, i) => {
      const left = from + gap + i * slice;
      const right = left + slice;
      const middle = (left + right) / 2;
      const selected = chosen(leaf);
      const activate = () => pick(leaf);
      const hold = family.ring ? undefined : () => strength(leaf);
      return (
        <Segment item={leaf} key={leaf.id} selected={selected} activate={activate} hold={hold} mark>
          <path
            d={sector(boundary, 389, left, right)}
            className={styles.hit}
            fill={ink}
            fillOpacity={selected ? 0.86 : 0.002}
          />
          <RadialText
            angle={middle}
            text={leaf.label(i18n.language)}
            radius={small ? 360 : 372}
            space={small ? 163 : 124}
            font={small ? 29 : 12.5}
          />
          {selected && (
            <circle
              transform={`translate(${point(382, middle)})`}
              r={small ? 6 : 3.3}
              fill="var(--tt-color-green)"
            />
          )}
        </Segment>
      );
    });

    return (
      <g key={family.id}>
        <path d={sector(inner, 388, from, end)} fill={ink} opacity=".075" />
        <Wash inner={small ? 300 : 334} outer={388} from={from} to={end} ink={ink} />
        {!small && (
          <>
            <path d={sector(inner, boundary, from, end)} fill={ink} opacity=".48" />
            <g className={styles.calligraphy}>{labels}</g>
          </>
        )}
        {!small && (
          <path d={`M${point(inner, from)}L${point(388, from)}`} className={styles.rule} />
        )}
        {notes}
      </g>
    );
  });
  return (
    <svg viewBox="-400 -400 800 800" className={styles.sheet}>
      {sections}
      <circle r={inner} className={styles.rule} />
      {!small && <circle r={boundary} className={styles.rule} />}
      <circle r={388} className={styles.rule} />
    </svg>
  );
}
