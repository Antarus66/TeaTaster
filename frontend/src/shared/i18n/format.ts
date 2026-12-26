import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';
import cs from '@/shared/i18n/locales/cs.json';

export const options = [
  { key: 'en', name: 'English', lang: 'en', locale: 'en-GB' },
  { key: 'ua', name: 'Українська', lang: 'uk', locale: 'uk-UA' },
  { key: 'cs', name: 'Čeština', lang: 'cs', locale: 'cs-CZ' },
] as const;

export type Language = (typeof options)[number]['key'];
export const languages = options.map(({ key }) => key);

// The original v1 contract guarantees these columns even on old drafts.
export const requiredLabels = ['en', 'ua'] as const satisfies readonly Language[];
export type WheelLabels = Record<(typeof requiredLabels)[number], string> &
  Partial<Record<Language, string>>;

export const resources = {
  en: { translation: en },
  ua: { translation: ua },
  cs: { translation: cs },
} satisfies Record<Language, { translation: typeof en }>;

export function languageFor(value: string | null) {
  return options.find(({ key }) => key === value) ?? options[0];
}

export const locale = (language: string) => languageFor(language).locale;

export function localizedLabel(labels: WheelLabels, language: string) {
  return labels[languageFor(language).key] ?? labels.en;
}

export function tastingDate(value: string, language: string, time = false) {
  return new Intl.DateTimeFormat(locale(language), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(time ? ({ hour: '2-digit', minute: '2-digit', second: '2-digit' } as const) : {}),
  }).format(new Date(value));
}

export function countLabel(
  count: number,
  language: string,
  kind: 'count' | 'infusionCount' = 'count',
) {
  const forms = resources[languageFor(language).key].translation.ui;
  const rule = new Intl.PluralRules(locale(language)).select(count);
  const suffix = rule === 'one' || rule === 'few' || rule === 'many' ? rule : 'other';
  return forms[`${kind}_${suffix}`].replace('{{count}}', String(count));
}
