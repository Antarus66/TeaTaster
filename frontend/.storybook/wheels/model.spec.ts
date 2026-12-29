import { expect, test } from '@playwright/test';
import { available, ordered, reading, type Row } from '@stories/wheelCatalog/data/model';
import { studies } from '@stories/wheelCatalog/data/studies';

const edition: Row = {
  stage: 'edition',
  id: 'minimalist',
  collection: 'TeaWheel',
  name: 'Glazed Cup',
  source: 'TeaWheel · 136',
  aliases: ['Flowing hues'],
  stories: { wheel: 'live--glazed', profile: 'live--plan', tower: 'live--tower' },
};
const rows = ordered([edition, ...studies.map((row) => ({ ...row, id: row.name }))]);

test('model sorts canonical names and combines aliases, sources, story and variant names with stage', () => {
  expect(rows).toEqual(ordered([...rows].reverse()));

  for (const query of [
    ' GLAZED CUP ',
    ' flowing Hues ',
    'TeaWheel',
    '136',
    'live--PLAN',
    'Minimalist',
  ]) {
    expect(reading(rows, query, 'edition').visible).toEqual([edition]);
  }

  expect(reading(rows, 'Minimalist', '').visible.map((item) => item.name)).toEqual([
    'Glazed Cup',
    'Minimalist',
    'Minimalist in color',
  ]);
  expect(reading(rows, '  Basket Weave ', 'study').selected?.name).toBe('Bamboo crown');
  expect(reading(rows, '  Basket Weave ', 'archive').selected).toBeUndefined();
});

test('selection follows stable IDs across filtering with first available view on entry', () => {
  const choice = 'minimalist';
  expect(reading(rows, '', 'archive', choice).selected?.name).toBe('Bamboo slips');
  expect(reading(rows, '', 'trial', choice).selected).toBeUndefined();
  expect(reading(rows, '', '', choice).selected).toBe(edition);
  expect(available(edition)).toEqual(['wheel', 'profile', 'tower']);
  const print = rows.find((item) => item.name === 'Bamboo slips');

  if (!print) throw Error('Missing Bamboo slips');

  expect(available(print)).toEqual(['wheel']);
  expect(available({ ...print, stage: 'study', stories: { tower: 'test--3d' } })).toEqual([
    'tower',
  ]);
});
