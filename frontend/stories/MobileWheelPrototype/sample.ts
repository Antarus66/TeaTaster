import { useTranslation } from 'react-i18next';
import { languageFor } from '@/shared/i18n/format';
import { shinoBands } from '@/shared/models/wheel';
import { editionSample } from '@stories/tasting/wheelCatalog';

const { tree } = editionSample('shino');
export const families = shinoBands(tree, true);
export const groups = families.flatMap(({ family, groups }) =>
  groups.map(({ group }) => ({ family, group, aromas: group.leaves() })),
);
export const aromas = tree.leaves();
export const citrus = groups.findIndex(({ aromas }) => aromas.some(({ id }) => id === 'lemon'));
export const cycle = (index: number) => ((index % groups.length) + groups.length) % groups.length;

const labels = {
  en: {
    drag: 'Drag to spin or tap a section',
    tap: 'Tap a family to see its aromas',
    hold: 'Hold an aroma to set its intensity',
    search: 'Find an aroma or family',
    nothing: 'No matching aromas',
    choose: 'Tap an aroma to add it here',
    previous: 'Previous group',
    next: 'Next group',
    back: 'Previous family',
    forward: 'Next family',
  },
  ua: {
    drag: 'Крутіть коло або торкніться сектора',
    tap: 'Торкніться родини, щоб побачити аромати',
    hold: 'Утримуйте аромат, щоб задати інтенсивність',
    search: 'Знайти аромат або родину',
    nothing: 'Ароматів не знайдено',
    choose: 'Торкніться аромату, щоб додати його',
    previous: 'Попередня група',
    next: 'Наступна група',
    back: 'Попередня родина',
    forward: 'Наступна родина',
  },
  cs: {
    drag: 'Otáčejte kolem nebo klepněte na výseč',
    tap: 'Klepnutím na rodinu zobrazíte vůně',
    hold: 'Podržením vůně nastavíte intenzitu',
    search: 'Hledat vůni nebo rodinu',
    nothing: 'Žádné odpovídající vůně',
    choose: 'Klepnutím přidáte vůni',
    previous: 'Předchozí skupina',
    next: 'Další skupina',
    back: 'Předchozí rodina',
    forward: 'Další rodina',
  },
};

export function useLabels() {
  const { t, i18n } = useTranslation();
  const lang = languageFor(i18n.language).key;
  return { t, lang, text: labels[lang] };
}
