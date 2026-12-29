import type { TimelineData } from '@/features/history';
import type { Filters } from '@/features/history/models/historyFilters';
import { page } from '@stories/shell/discovery';
import { choices, spring } from '@stories/review/springMist';

type RecordEntry = TimelineData['results'][number];
export const calendarTypes = ['Oolong', 'Black', 'Green', 'White'].map((name, i) => ({
  name,
  id: i + 1,
}));
export const aromas = choices.map((choice, i) => ({
  ...choice,
  id: '5086bd2e-6454-414e-93d6-' + String(i + 1).padStart(12, '0'),
  color: choice.color === 'white' ? '#ffffff' : choice.color,
}));
const teas = [
  ['Spring Mist', 'Cloud Ridge', 1, [1, 4, 9, 7, 2]],
  ['Silver Needle', 'Fuding', 4, [9, 6, 3, 7]],
  ['High Mountain', 'Alishan', 1, [4, 5, 0, 2, 8, 7]],
  ['Dragon Well', 'West Lake', 3, [12, 2, 3, 14]],
  ['Golden Buds', 'Yunnan', 2, [10, 5, 11, 13]],
  ['Iron Goddess', 'Anxi', 1, [4, 1, 6, 8, 3, 13]],
  ['White Peony', 'Zhenghe', 4, [1, 3, 4, 7]],
] as const;

const sessions: [string, number, number][] = [
  ['12-28T15:40', 0, 5],
  ['12-26T16:20', 1, 4],
  ['12-26T09:10', 2, 5],
  ['12-22T11:35', 3, 4],
  ['12-19T17:10', 4, 5],
  ['12-19T13:45', 5, 4],
  ['12-19T08:30', 6, 4],
  ['12-16T08:30', 2, 4],
  ['12-13T10:20', 4, 3],
  ['12-10T12:30', 1, 4],
  ['12-06T09:15', 5, 5],
  ['12-06T07:40', 0, 4],
  ['12-02T15:30', 3, 5],
  ['11-27T14:45', 5, 4],
  ['11-22T10:00', 0, 5],
  ['11-22T08:30', 2, 4],
  ['11-12T10:30', 4, 4],
  ['11-05T11:45', 6, 3],
  ['09-14T09:30', 3, 4],
];

const journal: RecordEntry[] = sessions.map(([date, tea, rating], index) => {
  const [name, producer, type, observations] = teas[tea];
  return {
    ...spring,
    id: index + 1,
    tea: {
      ...spring.tea,
      id: tea + 1,
      name,
      producer,
      type,
      type_name: calendarTypes[type - 1].name,
    },
    choices: observations.map((choice) => aromas[choice]),
    started_at: '2026-' + date + ':00',
    rating,
  };
});

// Fixture timestamps are local wall times. Live records need the same zone as history.
const dayOf = (entry: RecordEntry) => entry.started_at.slice(0, 10);

function matches(query: Filters, row: RecordEntry) {
  const includes = (text: string, search = '') => text.toLowerCase().includes(search.toLowerCase());
  return (
    includes(row.tea.name, query.name) &&
    includes(row.tea.producer ?? '', query.producer) &&
    (!query.type || String(row.tea.type) === query.type) &&
    (!query.rating || String(row.rating) === query.rating) &&
    (!query.aroma || row.choices.some((choice) => choice.id === query.aroma)) &&
    (!query.start || dayOf(row) >= query.start) &&
    (!query.end || dayOf(row) <= query.end)
  );
}

const short = ['Spring Mist', 'High Mountain', 'Silver Needle'].map((name, i) => ({
  ...spring,
  id: i + 1,
  tea: { ...spring.tea, name },
  choices: i ? aromas.slice(2, 7 + i) : aromas,
}));
const busy = Array.from({ length: 41 }, (_, i) => ({
  ...journal[4],
  id: i + 1,
  tea: {
    ...journal[4].tea,
    name: 'High mountain oolong with a very long producer and garden name ' + (i + 1),
  },
}));

export function calendarPage(key: string, fixture?: string) {
  const params = new URLSearchParams(key.split('?')[1]);
  const number = Number(params.get('page') ?? 1);
  const records =
    fixture === 'journal' ? journal : fixture === 'busy' ? busy : fixture === 'empty' ? [] : short;
  const filters = Object.fromEntries(params);
  const rows = records.filter((row) => matches(filters, row));
  const results = rows
    .slice((number - 1) * 20, number * 20)
    .map(({ id, tea, started_at, rating, tracking, choices }) => ({
      id,
      tea,
      started_at: new Date(started_at).toISOString(),
      rating,
      tracking,
      choices,
    }));
  return page(key, results, {
    total: rows.length,
    aromas,
  });
}
