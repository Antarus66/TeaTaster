import { expect, test } from 'vitest';

import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

import { layout } from '@/shared/models/wheel/layout';
import { flowingLayout } from '@/shared/models/wheel/flowing';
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

test.each([true, false])('Flowing hues centers the third family with compact=%s', (compact) => {
  const leaf = (id) => ({ id, kind: 'leaf', en: id, ua: id, color: '' });
  const family = (id, count) => ({
    ...leaf(id),
    kind: 'category',
    children: [
      { ...leaf(id + '.1'), kind: 'category', children: [leaf(id + '.1a')] },
      {
        ...leaf(id + '.2'),
        kind: 'category',
        children: Array.from({ length: count }, (_, i) => leaf(id + '.2.' + i)),
      },
    ],
  });
  const tree = new AromaTree({
    color: 'white',
    children: [family('a', 2), family('b', 4), family('c', 5), family('d', 1)],
  });
  const { families, rim, well, split } = flowingLayout(tree, compact);
  expect([well, split, rim]).toEqual(compact ? [170, 390, 390] : [127, 254, 414]);
  expect(families.reduce((sum, f) => sum + f.span, 0)).toBeCloseTo(360, 10);
  expect(families[2].angle).toBeCloseTo(0, 10);
  const [first, second] = families[2].parts;
  expect(first.span / second.span).toBeCloseTo(compact ? 1 : 2.45 / 5);
  const padding = compact ? 1.3 : 1.05;

  for (const { span, parts } of families) {
    expect(parts.reduce((sum, part) => sum + part.span, 0) + 2 * padding).toBeCloseTo(span, 10);

    for (const part of parts) {
      expect(part.leaves.map((item) => item.node)).toEqual(part.group.leaves());
      expect(part.leaves.reduce((sum, item) => sum + item.span, 0)).toBeCloseTo(part.span, 10);
    }
  }
});
