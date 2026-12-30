import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import {
  hash,
  prints,
  rows,
  stories,
  verifyIndex,
  verifyRows,
} from '#storybook/wheels/originals.mjs';

test('distinguish every original wheel study, print and argument', () => {
  const ids = [...new Set(stories.map((story) => story.split('&')[0]))];
  expect(rows).toHaveLength(32);
  expect(rows.flatMap((row) => Object.keys(row.views))).toHaveLength(58);
  expect(stories).toHaveLength(213);
  expect(ids).toHaveLength(182);
  expect(
    ids.filter((id) =>
      /^pages-prototypes-(aroma-atlas|shino|ink-wheel|independent-wheel)--/.test(id),
    ),
  ).toHaveLength(40);
  expect(Object.keys(prints)).toHaveLength(55);
  const files = Object.fromEntries(
    Object.keys(prints).map((name) => [
      name,
      hash(readFileSync('stories/wheelCatalog/prints/' + name)),
    ]),
  );
  const index = JSON.parse(readFileSync('storybook-static/index.json'));
  verifyIndex(Object.values(index.entries), files);
  const names = rows.map((row) => row.name);
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
});

test('reject equal-size substitutes for original wheel destinations', () => {
  const catalog = rows.map((row) => ({
    ...row,
    collection: row.name === 'Tea Room' ? 'TeaRoom' : 'TeaWheel',
  }));
  verifyRows(catalog);
  const change = (name, mutate) => {
    const copy = structuredClone(catalog);
    mutate(copy.find((row) => row.name === name));
    return () => verifyRows(copy);
  };
  expect(
    change('Citrus', (row) => {
      row.name = 'Shino';
    }),
  ).toThrow(/Duplicate/);
  expect(
    change('Lotus folio', (row) => {
      row.collection = 'TeaRoom';
    }),
  ).toThrow(/TeaWheel/);
  expect(
    change('Shino', (row) => {
      row.stage = 'trial';
    }),
  ).toThrow(/Shino/);
  expect(
    change('Bamboo crown', (row) => {
      row.views.profile = row.views.wheel;
    }),
  ).toThrow(/profile/);
  expect(
    change('Mountain fan', (row) => {
      row.versions.tower['Silk tassels'] = 'another';
    }),
  ).toThrow(/Silk tassels/);
  expect(
    change('Tea fan', (row) => {
      row.name = 'Other';
    }),
  ).toThrow(/Tea fan/);
  const entries = [...new Set(stories.map((story) => story.split('&')[0]))].map((id) => ({ id }));
  expect(() => verifyIndex([...entries.slice(1), entries[1]], prints)).toThrow(/Duplicate/);
  expect(() => verifyIndex(entries, { ...prints, 'atlas-a.jpg': 'missing' })).toThrow(/atlas-a/);
  expect(() => verifyIndex([...entries.slice(1), { id: 'other' }], prints)).toThrow(
    /Missing story/,
  );
});
