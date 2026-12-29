import { expect, test } from 'vitest';
import { boundary } from '#verification/architecture/graph/check.mjs';
import { compare } from '#verification/architecture/continuity/identities.mjs';

const registry = 'src/design-system/wheels/index.ts';
const admin = 'src/features/shell/components/WheelAdministration/mount.tsx';
const pure = 'src/shared/models/wheel/publication/edition.ts';
const expected = [
  'minimalist',
  'classic',
  'shino',
  'lotus',
  'cloudy-mountains',
  'citrus',
  'brush',
  'ripple',
  'folds',
];

function checkDesigns(entries) {
  const identities = entries.map(({ style }) => style);
  compare(expected, identities);

  for (const key of ['name', 'style', 'key', 'revision']) {
    const values = entries.map((item) => item[key]);

    if (new Set(values).size !== entries.length || values.includes(undefined)) {
      throw Error('Duplicate or missing ' + key);
    }
  }

  for (const entry of entries) compare(['wheel', 'profile', 'tower'], entry.views);
}

test('Wheel metadata stays behind a narrow, presentation-only entry', () => {
  expect(boundary(admin, registry)).toBeUndefined();
  expect(boundary(admin, 'src/design-system/wheels/designs/Citrus/index.ts')).toMatch(/public API/);
  expect(boundary(pure, registry)).toMatch(/pure/);
  expect(boundary(registry, admin)).toBeTruthy();
  expect(boundary(registry, 'stories/prints.ts')).toBeTruthy();
});

test('Reject incomplete or ambiguous designs even when counts agree', () => {
  const entries = expected.map((style, revision) => ({
    style,
    name: style,
    revision,
    key: style,
    views: ['wheel', 'profile', 'tower'],
  }));
  checkDesigns(entries);

  for (const change of [
    { name: 'classic' },
    { style: 'missing' },
    { key: 'shino' },
    { revision: 3 },
    { views: ['wheel', 'profile', 'profile'] },
  ]) {
    expect(() => checkDesigns([{ ...entries[0], ...change }, ...entries.slice(1)])).toThrow();
  }
});

test('Each registered design has all three views and one identity', async () => {
  const { designs } = await import('@/design-system/wheels');
  checkDesigns(designs);
});

test('The protected document and the drawing library work without a Next router', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const checkAdapter = (source) => {
    if (/next\/(router|link)|useRouter\(|\.slice\(0,\s*(9|designs.length)\)/.test(source)) {
      throw Error('Router dependency or fixed wheel count');
    }
  };

  for (const bad of [
    "import Link from 'next/link'",
    'rows.slice(0, 9)',
    'rows.slice(0, designs.length)',
  ]) {
    expect(() => checkAdapter(bad)).toThrow();
  }

  for (const file of [
    admin,
    registry,
    'src/design-system/organisms/SiteHeader/SiteHeader.tsx',
    'src/design-system/organisms/NamedWheels/NamedWheels.tsx',
  ]) {
    if (existsSync(file)) checkAdapter(readFileSync(file, 'utf8'));
  }
});
