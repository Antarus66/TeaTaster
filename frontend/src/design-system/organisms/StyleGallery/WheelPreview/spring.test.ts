import { expect, it } from 'vitest';
import { shinoAngles, shinoBands } from '@/shared/models/wheel';
import { shinoTree, minimalTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';

it.each([true, false])(
  'keeps Floral at noon and every published Shino note in its group (compact %s)',
  (compact) => {
    const rows = shinoBands(shinoTree, compact);
    const groups = rows.flatMap((row) => row.groups);
    const notes = groups.flatMap((g) => g.leaves);
    expect(rows).toHaveLength(16);
    expect(rows[2].angle).toBeCloseTo(0);
    expect(rows.reduce((sum, row) => sum + row.span, 0)).toBeCloseTo(360);
    expect(groups).toHaveLength(32);
    expect(rows[3].groups.flatMap((g) => g.leaves)).toHaveLength(8);
    expect(notes).toHaveLength(128);
    const ids = new Set(notes.map(({ node }) => node.id));
    expect(ids.size).toBe(128);
    expect(minimalTree.leaves().filter((note) => !ids.has(note.id))).toHaveLength(38);

    if (compact) expect(new Set(groups.map((g) => g.width.toFixed(5))).size).toBe(1);
  },
);

it('aligns the projected aromas with the detailed Shino rim', () => {
  const angles = shinoAngles(shinoTree);
  expect(angles.size).toBe(128);

  for (const { groups } of shinoBands(shinoTree, false)) {
    for (const { leaves } of groups) {
      for (const { node, angle } of leaves) {
        expect(angles.get(node.id)).toBeCloseTo((angle * Math.PI) / 180);
      }
    }
  }
});
