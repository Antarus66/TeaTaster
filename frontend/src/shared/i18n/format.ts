import en from '@/shared/i18n/locales/en.json';
import ua from '@/shared/i18n/locales/ua.json';

// ua is the persisted preference and catalog key. Intl expects Ukrainian as uk.
export const locale = (language: string) => (language === 'ua' ? 'uk-UA' : 'en-GB');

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
  const forms = language === 'ua' ? ua.ui : en.ui;
  const rule = new Intl.PluralRules(locale(language)).select(count);
  const key = kind + '_' + rule;

  return (
    forms[key as keyof typeof forms] || forms[(kind + '_other') as keyof typeof forms]
  ).replace('{{count}}', String(count));
}
