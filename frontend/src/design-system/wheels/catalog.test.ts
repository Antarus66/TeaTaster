import { expect, test } from 'vitest';
import { designs } from '@/design-system/wheels';
import { drawing } from '@/design-system/profile/styles/appearance';
import { isPublishedWheel } from '@/design-system/profile/styles/catalog';

test.each(designs)(
  '$name uses identical artwork for named, stock and public results',
  ({ name, key, artwork_version, style, revision, stock, premium }) => {
    const edition = { name, key, artwork_version, style, composition: stock, premium };
    expect(isPublishedWheel({ id: 9, ...edition })).toBe(true);
    expect(drawing(edition, 'live', revision)).toBe(style);
    expect(drawing({ ...edition, key: 'custom' }, 'review', revision)).toBe(style);
    expect(drawing(undefined, 'review', revision)).toBe(style);
    expect(drawing({ ...edition, premium: !premium }, 'live', revision)).toBeUndefined();
    expect(drawing({ ...edition, artwork_version: 999 }, 'review', revision)).toBeUndefined();
    expect(drawing(edition, 'live', 999)).toBeUndefined();
  },
);

test.each([
  ['brush', 10],
  ['ripple', 11],
  ['folds', 12],
  ['lotus', 13],
] as const)('additional %s on TeaRoom retains its own public revision', (style, revision) => {
  const edition = {
    key: 'spring',
    name: 'Spring',
    artwork_version: 1,
    style,
    composition: 'TeaRoom',
    premium: true,
  } as const;
  expect(drawing(edition, 'live', revision)).toBe(style);
  expect(drawing(undefined, 'review', revision)).toBe(style);
  expect(drawing({ ...edition, composition: 'TeaWheel' }, 'review', revision)).toBeUndefined();
});
