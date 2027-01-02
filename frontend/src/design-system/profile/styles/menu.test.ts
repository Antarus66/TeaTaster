import { describe, expect, it } from 'vitest';
import i18next from 'i18next';
import { wheelMenu } from '@/design-system/profile/styles/menu';
import type { WheelPicker } from '@/design-system/profile/workspace';
import type { WheelOption } from '@/shared/types/wheel';

const lotus: WheelOption = {
  id: 9,
  key: 'lotus',
  name: 'Lotus folio',
  style: 'lotus',
  artwork_version: 2,
  composition: 'TeaWheel',
  premium: true,
};
const brush: WheelOption = {
  id: 10,
  key: 'ink-currents',
  name: 'Ink currents',
  style: 'brush',
  artwork_version: 1,
  composition: 'TeaWheel',
  premium: true,
};
function picker(options: WheelOption[], previews: WheelPicker['previews'] = []): WheelPicker {
  return { options, previews, choose: () => undefined };
}

describe('wheel samples', () => {
  it('retains the exact publication and composition for separate named offers', () => {
    const other = {
      ...brush,
      id: 11,
      key: 'evening-ink',
      name: 'Evening ink',
      composition: 'TeaRoom',
    } as const;
    const { samples } = wheelMenu(picker([lotus, brush, other]), undefined, i18next.t);
    expect(samples).toHaveLength(3);
    expect(samples.map((sample) => sample.kind)).toEqual(['published', 'published', 'published']);
    expect(samples.map((sample) => sample.key)).toEqual(['lotus', 'ink-currents', 'evening-ink']);
    expect(samples[0]).toMatchObject({ edition: lotus, style: 'lotus', teaWheel: true });
    expect(samples[1]).toMatchObject({ edition: brush, teaWheel: true });
    expect(samples[2]).toMatchObject({ edition: other, teaWheel: false });
  });

  it('uses only eligible paid options and preserves the supplied order', () => {
    const invalid = { ...brush, id: 12, key: 'unsupported', artwork_version: 99 };
    const free = { ...brush, id: 13, key: 'free-ink', premium: false };
    const { samples } = wheelMenu(picker([brush, invalid, free, lotus]), undefined, i18next.t);
    expect(samples.map((sample) => sample.key)).toEqual(['ink-currents', 'lotus']);
    expect(
      wheelMenu(picker([lotus]), undefined, i18next.t).samples.map((sample) => sample.key),
    ).toEqual(['lotus']);
  });

  it('keeps legacy temporary previews separate from published editions', () => {
    const old = { id: 1, key: 'room', name: 'Tea Room', style: 'classic', artwork_version: 1 };
    const legacy = wheelMenu(picker([old], ['brush', 'folds']), undefined, i18next.t);
    expect(legacy.samples).toMatchObject([
      { kind: 'temporary', style: 'brush', teaWheel: false },
      { kind: 'temporary', style: 'folds', teaWheel: false },
    ]);
    expect(
      wheelMenu(picker([lotus], ['brush']), undefined, i18next.t).samples.map(
        (sample) => sample.key,
      ),
    ).toEqual(['lotus']);
  });
});
