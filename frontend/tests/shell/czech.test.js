import { readFileSync } from 'node:fs';
import { afterEach, expect, test, vi } from 'vitest';
import { createInstance } from 'i18next';
import i18n, { restoreLanguage } from '@/shared/i18n';
import { countLabel, locale, localizedLabel, resources, tastingDate } from '@/shared/i18n/format';
import { occurrenceLabel } from '@/design-system/labels/profile';
import { AromaTree, layout, validateWheel } from '@/shared/models/wheel';
import { readings } from '@/shared/models/tasting';
import { groups } from '@/features/tasting/models/infusions/groups';
import { filterOptions } from '@/features/history/models/historyFilters';
import { historicalWheel } from '@stories/review/historicalWheel';

const cs = resources.cs.translation;
function compare(source, target) {
  if (typeof source === 'string') {
    expect(target.trim()).not.toBe('');
    expect(target).toEqual(target.normalize('NFC'));
    const params = (value) => value.match(/{{\w+}}/g)?.sort() ?? [];
    expect(params(target)).toEqual(params(source));
    return;
  }

  expect(Object.keys(target).sort()).toEqual(Object.keys(source).sort());

  for (const key of Object.keys(source)) compare(source[key], target[key]);
}
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});
test('covers every interface, accessible message, historical category and seed label', () => {
  compare(resources.en.translation, cs);
  compare(resources.en.translation, resources.ua.translation);
  expect(cs.aromas).toEqual(JSON.parse(readFileSync('../backend/tea/seed/cs.json', 'utf8')));
  expect(Object.keys(cs.aromas)).toHaveLength(170);
});
test('reads full Czech sentences, intensity descriptions and brewing units', async () => {
  const instance = createInstance();
  await instance.init({ lng: 'cs', resources, interpolation: { escapeValue: false } });
  const t = instance.t.bind(instance);
  expect(occurrenceLabel(t, 'Limetka', 2, 3)).toBe(
    'Limetka · 2. nálev · Intenzita 3 z 5 · Výrazný tón',
  );
  expect(t('ui.removeFromInfusions', { label: 'Vápno' })).toBe(
    'Odebrat ze všech nálevů položku „Vápno“',
  );
  expect(t('ui.confirmRevoke', { tea: 'Spring Mist' })).toContain('čaje „Spring Mist“?');
  expect(t('ui.notes')).toBe('Poznámky');
  expect(t('ui.invalidMeasurement')).toBe('Zadejte hodnotu větší než nula.');
  expect(t('status.404')).toBe('Stránka nebyla nalezena');
  expect(
    readings({ temperature: 90, volume: 150, weight: 4, seconds: 30 }, t).map((m) => m.unit),
  ).toEqual(['°C', 'ml', 'g', 's']);

  for (let i = 1; i <= 5; i++) {
    expect(occurrenceLabel(t, 'Vápno', 1, i)).toContain(cs.ui['strength' + i]);
  }
});
test('Czech plurals, midnight and collation preserve identity', () => {
  const counts = [0, 1, 2, 4, 5, 11, 21, 22];
  expect(counts.map((n) => countLabel(n, 'cs', 'infusionCount'))).toEqual([
    '0 nálevů',
    '1 nálev',
    '2 nálevy',
    '4 nálevy',
    '5 nálevů',
    '11 nálevů',
    '21 nálevů',
    '22 nálevů',
  ]);
  expect(counts.map((n) => countLabel(n, 'cs'))).toEqual([
    '0 položek',
    '1 položka',
    '2 položky',
    '4 položky',
    '5 položek',
    '11 položek',
    '21 položek',
    '22 položek',
  ]);
  expect(locale('ua')).toBe('uk-UA');
  expect(locale('cz')).toBe('en-GB');
  expect(tastingDate('2026-12-20T00:01:49', 'cs', true)).toContain('00:01:49');
  expect(tastingDate('2026-12-19T23:59:59', 'cs')).toBe('19. 12. 2026');
  const names = ['Chmel', 'Čaj', 'Hruška', 'Citron', 'Citron'];
  const selected = names.map((label, i) => ({ label: () => label, id: String(i) })).reverse();
  expect(groups({ tracking: false }, selected, 'cs')[0].items.map((i) => i.id)).toEqual([
    '3',
    '4',
    '1',
    '2',
    '0',
  ]);
  const choices = [{ id: 'a', en: 'Lemon', ua: 'Лимон', cs: 'Citronová kůra' }];
  expect(filterOptions([], choices, 'cs').aroma).toEqual([{ label: 'Citronová kůra', value: 'a' }]);
  expect(localizedLabel({ en: 'Lemon', ua: 'Лимон' }, 'cs')).toBe('Lemon');
});
test('restores explicit choices and removes the preference listener', async () => {
  localStorage.setItem('tea.language', 'ua');
  const off = restoreLanguage();
  expect(document.documentElement.lang).toBe('uk');
  await i18n.changeLanguage('cs');
  expect(document.documentElement.lang).toBe('cs');
  off();
  await i18n.changeLanguage('en');
  expect(localStorage.getItem('tea.language')).toBe('cs');
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw Error('denied');
  });
  const cleanup = restoreLanguage();
  expect(document.documentElement.lang).toBe('en');
  cleanup();
});
test('accepts whole editions only and preserves geometry', () => {
  const old = JSON.parse(
    JSON.stringify(historicalWheel, (key, v) => (key === 'cs' ? undefined : v)),
  );

  for (const revision of [1, 2]) {
    for (const wheel of [old, historicalWheel]) {
      expect(validateWheel({ ...wheel, revision }).size).toBe(142);
    }
  }

  const tree = new AromaTree(historicalWheel.root);
  expect(tree.label('cs')).toBe('');
  expect(tree.leaves().every((leaf) => leaf.label('cs') === leaf.raw.cs)).toBe(true);
  const shape = (wheel) =>
    layout(new AromaTree(wheel.root)).spans.map((s) => [s.start, s.end, s.node.id]);
  expect(shape(old)).toEqual(shape(historicalWheel));
  old.root.children[0].cs = 'Jediný';
  expect(() => validateWheel(old)).toThrow('Incomplete');
  old.root.children[0].cs = ' ';
  expect(() => validateWheel(old)).toThrow('Invalid');
});
