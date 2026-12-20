import type { TimelineData } from '../components/Timeline';
import type { Display } from '../components/Result';
import schema from '../aroma-schema.json';

const names = [
  ['Lemon', 'Лимон', 'fruits'],
  ['Rose', 'Троянда', 'flowers'],
  ['Fresh', 'Свіжий'],
  ['Sweet', 'Солодкий'],
  ['Jasmine', 'Жасмин', 'flowers'],
  ['Fig', 'Інжир', 'fruits'],
  ['Cherry', 'Вишня', 'fruits'],
  ['Velvety', 'Оксамитовий'],
  ['Bright', 'Яскравий'],
  ['Light honey', 'Світлий мед', 'sweets'],
  ['Dark honey', 'Темний мед', 'sweets'],
  ['Cardamom', 'Кардамон', 'spices'],
  ['Roasted chestnut', 'Смажений каштан', 'vegetables'],
  ['Rich', 'Насичений'],
  ['Astringent', 'Терпкий'],
];
export const choices = names.map(([en, ua, family], index) => ({
  id: String(index),
  en,
  ua,
  color: schema.children.find((c) => c.name === family)?.color ?? 'white',
}));
export const occurrences = [
  [0, 1, 2, 3],
  [4, 5, 6, 7, 8],
  [0, 9, 10, 11, 12, 13, 14],
].map((ids, index) => ({ number: index + 1, picks: ids.map(String) }));
export const spring: TimelineData['results'][number] = {
  id: 1,
  tea: {
    id: 1,
    name: 'Spring Mist',
    producer: 'Cloud Ridge',
    type: 1,
    type_name: 'Oolong',
    year: 2026,
    archived_at: null,
  },
  started_at: '2026-12-20T12:15:49',
  rating: 4,
  tracking: true,
  choices,
};
export const comparison: Display = {
  ...spring,
  groups: occurrences,
  notes: '',
  wheel: {
    revision: 2,
    published: spring.started_at,
    root: { color: schema.color, children: choices.map((c) => ({ ...c, kind: 'leaf' as const })) },
  },
};
