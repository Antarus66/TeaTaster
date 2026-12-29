import { arc } from 'd3';
import type { KeyboardEvent, ReactNode } from 'react';
import { ArcLabel } from '@/design-system';
import s from '@stories/IndependentWheelPrototype/art/Wheel.module.css';

export function spokenLabel(full: string, caption = full) {
  return full === caption || full.startsWith(caption + ' ') ? full : caption + ' · ' + full;
}

export function sector(angle: number, start: number, end: number, corner = 3) {
  const half = (angle * Math.PI) / 360;
  return (
    arc().cornerRadius(corner)({
      startAngle: -half,
      endAngle: half,
      innerRadius: start,
      outerRadius: end,
    }) || ''
  );
}
type TargetProps = {
  name: string;
  action: () => void;
  active: boolean;
  angle: number;
  children: ReactNode;
  kind: string;
};
export function Target({ name, action, active, angle, children, kind }: TargetProps) {
  function press(event: KeyboardEvent<SVGGElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  }
  return (
    <g
      transform={`rotate(${angle})`}
      data-tier={kind}
      className={s.target}
      role="button"
      aria-label={name}
      aria-pressed={active}
      tabIndex={0}
      onClick={action}
      onKeyDown={press}
    >
      {children}
    </g>
  );
}
export function reverse(angle: number) {
  return Math.cos((angle * Math.PI) / 180) < 0;
}

type CaptionProps = {
  angle: number;
  radius: number;
  size: number;
  label: string;
  max: number;
  weight?: number;
};
export function Curve({ angle, radius, size, label, max, weight = 500 }: CaptionProps) {
  const length = Math.min(max, label.length * size * 0.51);
  return (
    <ArcLabel
      label={label}
      radius={radius}
      size={size}
      length={length}
      reverse={reverse(angle)}
      weight={weight}
    />
  );
}
export function Radial({ angle, radius, size, label, max, weight = 450 }: CaptionProps) {
  const flip = Math.sin((angle * Math.PI) / 180) < 0;
  const length = label.length * size * 0.51 > max ? max : undefined;
  return (
    <text
      transform={`translate(0 ${-radius}) rotate(${flip ? 90 : -90})`}
      dominantBaseline="central"
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      textLength={length}
      lengthAdjust="spacingAndGlyphs"
      pointerEvents="none"
    >
      {label}
    </text>
  );
}
