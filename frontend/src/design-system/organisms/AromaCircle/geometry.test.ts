import { expect, test } from 'vitest';

import { choiceGeometry, ringLayout } from '@/design-system/organisms/AromaCircle/geometry';

test('only outer selections extend beyond the normal rim', () => {
  for (const ring of ['outer', 'taste', 'character'] as const) {
    const layout = ringLayout(ring, 8);
    const normal = choiceGeometry(layout, 0, 'tea', false);
    const selected = choiceGeometry(layout, 0, 'tea', true);
    expect(normal.sector.length).toBeGreaterThan(0);
    expect(selected.sector !== normal.sector).toBe(ring === 'outer');
    expect(selected.angle).toBe(normal.angle);
  }
});

test('taste labels follow the tangent and radial labels flip past 180 degrees', () => {
  const taste = choiceGeometry(ringLayout('taste', 4), 3, 'tea', false);
  expect(taste).toMatchObject({ angle: 270, tangent: true, flip: false });

  for (const ring of ['outer', 'character'] as const) {
    const layout = ringLayout(ring, 5);
    expect(choiceGeometry(layout, 2, 'tea', false)).toMatchObject({
      angle: 180,
      tangent: false,
      flip: false,
    });
    expect(choiceGeometry(layout, 3, 'tea', false)).toMatchObject({
      angle: 252,
      tangent: false,
      flip: true,
    });
  }
});
