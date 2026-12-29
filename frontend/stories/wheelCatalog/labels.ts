import { useTranslation } from 'react-i18next';

export function useLabels() {
  const { i18n, t } = useTranslation();
  const locale = i18n.language;
  const text = (en: string, ua: string, cs: string) =>
    locale === 'ua' ? ua : locale === 'cs' ? cs : en;
  return {
    locale,
    title: text('Wheel catalog', 'Каталог кіл', 'Katalog kol'),
    search: text('Find a wheel or view', 'Знайти коло або вигляд', 'Najít kolo nebo pohled'),
    views: text('Views', 'Вигляди', 'Pohledy'),
    versions: text('Other versions', 'Інші версії', 'Další verze'),
    open: text('Open story', 'Відкрити історію', 'Otevřít příběh'),
    unavailable: text('Preview unavailable', 'Перегляд недоступний', 'Náhled není k dispozici'),
    print: text('Open print', 'Відкрити зображення', 'Otevřít obrázek'),
    empty: text('No matching designs', 'Збігів немає', 'Žádná shoda'),
    all: text('All designs', 'Усі дизайни', 'Všechny návrhy'),
    stage: {
      edition: text('Published', 'Опубліковано', 'Vydáno'),
      trial: text('Trial', 'Проба', 'Zkouška'),
      study: text('Study', 'Ескіз', 'Studie'),
      archive: text('Archive', 'Архів', 'Archiv'),
    },
    view: { wheel: text('Wheel', 'Коло', 'Kolo'), profile: '2D', tower: '3D' },
    long: { wheel: t('profile.wheel'), profile: t('profile.plan'), tower: t('profile.tower') },
    infusions: text('6 infusions', '6 проливів', '6 nálevů'),
    aromas: text('aromas', 'ароматів', 'vůní'),
    note: text(
      '120 aromas, 10 tastes and textures, 12 character notes',
      '120 ароматів, 10 смаків і текстур, 12 рис характеру',
      '120 vůní, 10 chutí a textur, 12 charakterových tónů',
    ),
  };
}
