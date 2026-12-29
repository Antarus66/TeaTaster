import { AromaTree } from '@/shared/models/wheel';
import type { TimelineData } from '@/features/history';
import type { Display } from '@/shared/types/tasting';

import schema from '#aroma-schema';

const names = [
  ['Lemon', 'Citron', 'Лимон', 'fruits'],
  ['Rose', 'Růže', 'Троянда', 'flowers'],
  ['Fresh', 'Svěží', 'Свіжий'],
  ['Sweet', 'Sladký', 'Солодкий'],
  ['Jasmine', 'Jasmín', 'Жасмин', 'flowers'],
  ['Fig', 'Fík', 'Інжир', 'fruits'],
  ['Cherry', 'Višeň', 'Вишня', 'fruits'],
  ['Velvety', 'Sametový', 'Оксамитовий'],
  ['Bright', 'Jasný', 'Яскравий'],
  ['Light honey', 'Světlý med', 'Світлий мед', 'sweets'],
  ['Dark honey', 'Tmavý med', 'Темний мед', 'sweets'],
  ['Cardamom', 'Kardamom', 'Кардамон', 'spices'],
  ['Roasted chestnut', 'Pečený kaštan', 'Смажений каштан', 'vegetables'],
  ['Rich', 'Bohatý', 'Насичений'],
  ['Astringent', 'Svíravý', 'Терпкий'],
];

export const choices = names.map(([en, cs, ua, family], index) => ({
  id: String(index),
  en,
  cs,
  ua,
  color: schema.children.find((c) => c.name === family)?.color ?? 'white',
}));

export const occurrences = [
  [0, 1, 2, 3],
  [4, 5, 6, 7, 8],
  [0, 9, 10, 11, 12, 13, 14],
].map((ids, index) => ({ number: index + 1, picks: ids.map(String) }));

const base = {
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

export const comparison = {
  ...base,
  groups: occurrences,
  notes: '',
  wheel: {
    revision: 2,
    published: base.started_at,
    root: { color: schema.color, children: choices.map((c) => ({ ...c, kind: 'leaf' as const })) },
  },
} satisfies Display;

export const spring: TimelineData['results'][number] = {
  ...base,
  wheel: { id: 1, revision: comparison.wheel.revision },
  profile: {
    tree: new AromaTree(comparison.wheel.root),
    tracking: true,
    groups: occurrences.map((group) => ({ ...group, fields: [] })),
  },
};
