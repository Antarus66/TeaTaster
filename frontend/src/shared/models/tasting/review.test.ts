import { expect, test } from 'vitest';

import i18n from '@/shared/i18n';

import type { Display, Saved } from '@/shared/types/tasting';
import { projectReview, selectReview } from '@/shared/models/tasting/review';

function freeze<T extends object>(value: T): T {
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') freeze(child);
  }

  return Object.freeze(value);
}

const spring = freeze<Display>({
  wheel: {
    revision: 2,
    published: '2026-12-19T12:15:49Z',
    root: {
      color: 'white',
      children: [
        {
          id: 'lemon',
          kind: 'leaf',
          color: '#de9982',
          en: 'Lemon',
          ua: 'Лимон',
        },
        {
          id: 'rose',
          kind: 'leaf',
          color: '#d8c8bd',
          en: 'Rose',
          ua: 'Троянда',
        },
        { id: 'fresh', kind: 'leaf', color: '', en: 'Fresh', ua: 'Свіжий' },
        { id: 'old', kind: 'leaf', color: 'olive', en: 'Retired', ua: 'Лимон' },
      ],
    },
  },
  tea: {
    name: 'Spring Mist',
    type_name: 'Oolong',
    producer: 'Cloud Ridge',
    year: 2026,
  },
  tracking: true,
  started_at: '2026-12-20T12:15:49Z',
  notes: 'Citrus',
  rating: 4,
  groups: [
    { number: 2, picks: ['lemon', 'fresh'] },
    {
      number: 1,
      picks: ['lemon', 'rose'],
      temperature: 85,
      volume: 150,
      weight: 4,
      seconds: 30,
    },
  ],
});

const gaps = freeze<Saved>({
  ...spring,
  id: 1,
  saved_at: spring.started_at,
  tea: { ...spring.tea, id: 2, type: 4, archived_at: null },
  wheel: { ...spring.wheel, id: 5, published: spring.started_at },
  groups: [spring.groups[1], { number: 3, picks: ['lemon', 'fresh'], seconds: 10 }],
});

const flat = freeze<Display>({
  ...spring,
  tracking: false,
  tea: { ...spring.tea, producer: '', year: null },
  groups: [{ picks: ['lemon', 'old'], seconds: 20 }],
});

const project = (data: Display, lang = 'en') =>
  projectReview(data, lang, (key) => i18n.t(key, { lng: lang }));

test('strengths stay on the original occurrence through sorting and filtering', () => {
  const rated: Display = {
    ...spring,
    groups: [
      { ...spring.groups[0], intensities: { lemon: 2 } },
      { ...spring.groups[1], intensities: { lemon: 4 } },
    ],
  };

  for (const language of ['en', 'ua']) {
    const model = project(rated, language);
    expect(selectReview(model, 0).shown.map((g) => g.intensities?.lemon)).toEqual([4, 2]);
    expect(selectReview(model, 2).shown[0].intensities).toEqual({ lemon: 2 });
    expect(model.choices.get('lemon')).not.toHaveProperty('intensity');
  }

  expect(
    project({ ...flat, groups: [{ picks: ['lemon'], intensities: { lemon: 1 } }] }).groups[0]
      .intensities,
  ).toEqual({ lemon: 1 });
  expect(project(spring).groups[0].intensities).toBeUndefined();
});

test('public and private fixtures retain pinned wheel and available readings', () => {
  const model = project(spring);
  expect(model.facts).toBe('Oolong · Cloud Ridge · 2026');
  expect(selectReview(model, 0).selected).toEqual(['lemon', 'rose', 'fresh']);
  expect(model.groups[0].fields.map((f) => [f.value, f.unit])).toEqual([
    [85, '°C'],
    [150, 'ml'],
    [4, 'g'],
    [30, 's'],
  ]);
  expect(selectReview(model, 2).shown[0].fields).toEqual([]);
  expect(selectReview(project(gaps), 3).selected).toEqual(['fresh', 'lemon']);
  expect(project(gaps).repeats.map((c) => c.numbers)).toEqual([[1, 3]]);
  expect(selectReview(project(gaps), 2).active).toBe(0);
});

test('untracked and sparse historical data preserve distinct translated choices', () => {
  const model = project(flat, 'ua');
  expect(model.facts).toBe('Oolong');
  expect(model.groups[0].fields).toEqual([{ key: 'seconds', label: 'Час', unit: 'с', value: 20 }]);
  expect([...model.choices.values()].map((c) => [c.label, c.color])).toEqual([
    ['Лимон', '#de9982'],
    ['Лимон', 'olive'],
  ]);
  expect(
    project({
      ...flat,
      wheel: {
        revision: 0,
        published: spring.started_at,
        root: flat.wheel.root,
      },
    }).tree,
  ).toBeNull();
});

test('localized chip order preserves IDs and all sparse rows', () => {
  const saved = freeze({
    ...spring,
    groups: [...spring.groups, { number: 20, picks: ['old', 'lemon', 'fresh'] }],
  });
  const en = project(saved);
  expect(en.groups.map((g) => g.number)).toEqual([1, 2, 20]);
  expect(selectReview(en, 20).selected).toEqual(['fresh', 'lemon', 'old']);
  expect(selectReview(project(saved, 'ua'), 20).selected).toEqual(['lemon', 'old', 'fresh']);
  expect(project({ ...flat, groups: [{ picks: ['old', 'lemon'] }] }, 'ua').groups[0].picks).toEqual(
    ['lemon', 'old'],
  );
  expect(en.groups).toHaveLength(3);
});
