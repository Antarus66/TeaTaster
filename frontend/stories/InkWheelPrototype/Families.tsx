import { useTranslation } from 'react-i18next';

import {
  Label,
  RadialText,
  Segment,
  Wash,
  arc,
  pigment,
  point,
  sector,
  type DialProps,
} from '@stories/InkWheelPrototype/drawing';
import styles from '@stories/InkWheelPrototype/InkWheel.module.css';

export function Families({
  families,
  active,
  small,
  choose,
  chosen,
  fan = false,
}: DialProps & { fan?: boolean }) {
  const { i18n } = useTranslation();
  const step = (fan ? 180 : 360) / families.length;
  const offset = fan
    ? -90 + step / 2
    : -families.findIndex((group) => group.id === 'flowers') * step;
  const inner = fan ? (small ? 156 : 174) : small ? 240 : 285;
  const segments = families.map((group, i) => {
    const angle = offset + i * step;
    const start = angle - step / 2;
    const end = angle + step / 2;
    const ink = pigment(group);
    const selected = group === active;
    const filled = group.leaves().some(chosen);
    const label = group.label(i18n.language);
    const select = () => choose(group);
    const large = label.length > 11;
    const font = Math.min(20.5, 226 / label.length);
    const clip = sector(inner, 389, start, end);
    const breakAt = label.lastIndexOf(' ') + 1;
    const split = breakAt > 0 && small && !fan && label.length > 10;
    const lines = split ? [label.slice(0, breakAt), label.slice(breakAt)] : [label];
    const radial = lines.map((text, row) => (
      <RadialText
        key={text}
        text={text}
        angle={angle}
        line={split ? (row === 0 ? -14 : 14) : 0}
        radius={(inner + 388) / 2 + (small ? 7 : 3)}
        centered
        font={small ? (split ? 24 : 28) : 21}
        space={388 - inner - 31}
      />
    ));
    return (
      <Segment key={group.id} item={group} selected={selected} activate={select}>
        <path
          className={styles.hit}
          d={clip}
          fill={ink}
          fillOpacity={selected ? 0.5 : fan ? 0.09 : 0.055}
        />
        <Wash
          inner={fan ? 268 : small ? 325 : 342}
          outer={388}
          from={start + 0.16}
          to={end - 0.16}
          ink={ink}
        />
        <path
          d={arc(388, start + 0.12, end - 0.12)}
          stroke={selected ? 'var(--tt-color-green)' : ink}
          strokeWidth={selected ? 5 : 2.4}
          fill="none"
        />
        <path d={`M${point(inner, start)}L${point(388, start)}`} className={styles.rule} />
        {small || fan ? (
          radial
        ) : (
          <g className={styles.calligraphy}>
            <Label
              text={label}
              angle={angle}
              radius={337}
              span={step + 2}
              font={large ? font : 20}
            />
          </g>
        )}
        {filled && (
          <circle
            transform={`translate(${point(inner + 10, angle)})`}
            r={small ? 5.8 : 4.2}
            fill="var(--tt-color-green)"
          />
        )}
      </Segment>
    );
  });

  return (
    <svg viewBox="-400 -400 800 800" className={styles.sheet}>
      {fan ? (
        <path d={arc(inner, -90, 90)} className={styles.rule} />
      ) : (
        <circle r={inner} className={styles.rule} />
      )}
      {fan && <path d={`M${inner},0H388`} className={styles.rule} />}
      {segments}
    </svg>
  );
}
