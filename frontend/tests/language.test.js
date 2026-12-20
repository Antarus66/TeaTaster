import { test, expect } from 'vitest';
import en from '../i18n/locales/en.json';
import ua from '../i18n/locales/ua.json';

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
