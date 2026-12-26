import { expect, test } from 'vitest';

import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';
import { countLabel, tastingDate } from '@/shared/i18n/format';

test('both languages supply every control label and preserve its placeholders', () => {
  for (const section of ['ui', 'navbar', 'degustation']) {
    expect(Object.keys(ua[section]).sort()).toEqual(Object.keys(en[section]).sort());

    for (const [key, english] of Object.entries(en[section])) {
      const ukrainian = ua[section][key];
      expect(ukrainian, key).toMatch(/[а-яіїєґ]/i);
      const placeholders = (text) => (text.match(/{{\w+}}/g) || []).sort();
      expect(placeholders(ukrainian), key).toEqual(placeholders(english));
    }
  }
});

test('uses Ukrainian plural rules with persisted ua and local review seconds', () => {
  expect([0, 1, 2, 5, 11, 21, 22].map((n) => countLabel(n, 'ua'))).toEqual([
    '0 виборів',
    '1 вибір',
    '2 вибори',
    '5 виборів',
    '11 виборів',
    '21 вибір',
    '22 вибори',
  ]);
  expect(countLabel(1, 'ua', 'infusionCount')).toBe('1 пролив');
  expect(countLabel(2, 'ua', 'infusionCount')).toBe('2 проливи');
  expect(countLabel(5, 'ua', 'infusionCount')).toBe('5 проливів');
  expect(countLabel(1, 'en')).toBe('1 pick');
  const value = '2026-12-20T00:01:49';
  expect(tastingDate(value, 'ua', true)).toContain('00:01:49');
  expect(tastingDate(value, 'en')).toBe('20 Dec 2026');
});
