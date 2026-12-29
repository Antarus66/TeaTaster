import { type Dial, bandPlan } from '@stories/PaperWheelPrototype/model';

// Values describe the print. They never alter recorded flavor colors or the saved vocabulary.
export const finishes = {
  silk: { layout: 'rim', tint: 0.44, family: 0.21, group: 0.13, gap: 0.6, rule: 0 },
  celadon: {
    layout: 'band',
    tint: 0.42,
    family: 0.28,
    group: 0.15,
    gap: 0.3,
    rule: 0.27,
  },
  waka: { layout: 'wide', tint: 0.15, family: 0.49, group: 0.08, gap: 1.55, rule: 0 },
  bamboo: { layout: 'rim', tint: 0.035, family: 0.58, group: 0.38, gap: 1.05, rule: 0 },
  citrus: {
    layout: 'band',
    tint: 0.48,
    family: 0,
    group: 0.17,
    gap: 0.45,
    rule: 0.37,
  },
  mist: { layout: 'rim', tint: 0.58, family: 0.08, group: 0.06, gap: 0.13, rule: 0 },
  moon: { layout: 'wide', tint: 0.23, family: 0.39, group: 0.14, gap: 0.44, rule: 0.2 },
  resist: { layout: 'band', tint: 0.22, family: 0.56, group: 0.18, gap: 1.23, rule: 0 },
  letter: { layout: 'band', tint: 0, family: 0.53, group: 0.27, gap: 0.78, rule: 0.32 },
  shino: { layout: 'rim', tint: 0.32, family: 0.25, group: 0.16, gap: 0.3, rule: 0.18 },
} as const;
export type Finish = keyof typeof finishes;
export type Reading = Omit<Dial, 'plate'> & { finish: Finish };
export function plan({ finish, compact }: Reading) {
  const print = finishes[finish];
  const wide = print.layout === 'wide';
  const middle = print.layout === 'band' && !compact;
  const detailed = !compact && !wide;
  const bands = bandPlan('silk', !detailed);
  const inner = !compact && finish === 'moon';
  const start = inner ? 210 : compact ? 141 : wide ? 158 : middle ? 96 : 105;
  const split = inner ? 484 : compact ? 408 : wide ? 413 : middle ? 235 : 248;
  const head = inner ? start : middle ? split : compact ? 408 : wide ? 413 : 426;
  const end = inner ? 274 : middle ? 294 : 484;
  const far = middle ? 484 : head;
  const near = middle ? end : split;
  return { inner, print, bands, wide, middle, detailed, start, split, head, end, near, far };
}
export type Plan = ReturnType<typeof plan>;
