import { expect, test } from 'vitest';

import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

import { layout } from '@/shared/models/wheel/layout';
import { AromaTree } from '@/shared/models/wheel/AromaTree';
import schema from '#aroma-schema';

function adapt(n) {
  return {
    ...n,
    id: n.name,
    kind: n.children ? 'category' : 'leaf',
    en: en.aromas[n.name],
    ua: ua.aromas[n.name],
    children: n.children?.map(adapt),
  };
}

test('ordered print geometry', () => {
  const { step, outer, spans, taste, character } = layout(new AromaTree(adapt(schema)));
  expect(step).toBe(3);
  expect(spans.filter((s) => !s.depth).map((s) => s.start)).toEqual([
    0, 24, 69, 93, 117, 144, 153, 180, 219, 252, 267, 276, 291, 306,
  ]);
  expect([outer.length, taste.length, character.length]).toEqual([120, 10, 12]);
  const choices = [...outer, ...taste, ...character];
  expect(new Set(choices.map((n) => n.id)).size).toBe(142);
  expect(choices.every((n) => n.label('en') && n.label('ua'))).toBe(true);

  for (const s of spans) {
    expect(outer.slice(s.start / step, s.end / step)).toEqual(s.node.leaves());
  }

  expect(outer.slice(-18).map((n) => n.id)).toEqual(
    expect.arrayContaining(['coffee', 'caramel', 'dark chocolate']),
  );
});
