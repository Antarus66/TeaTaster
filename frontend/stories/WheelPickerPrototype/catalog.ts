import { useTranslation } from 'react-i18next';
import type { PremiumStyle } from '@/design-system/profile/styles/catalog';
import { languageFor } from '@/shared/i18n/format';
import { AromaTree } from '@/shared/models/wheel';
import { liveDraft } from '@stories/tasting/LiveFixture';
import families from '@stories/WheelPickerPrototype/sample.json';

// Freeze the family captions, pigments and aroma labels from Independent wheel R1.
// Shared IDs are assigned explicitly in the fixture, including the fruit sense of Lime.
// The provisional drawing is only for comparing picker interactions.
const study = new AromaTree({
  color: '',
  children: families.map(({ notes, ...family }, index) => ({
    ...family,
    id: 'family-' + index,
    kind: 'category',
    children: notes.map((label) => ({
      ...label,
      kind: 'leaf',
      color: family.color,
    })),
  })),
});

// The original Classic and Lotus presentations use the same aroma IDs and family structure.
const legacy = {
  tree: new AromaTree(liveDraft.wheel.root),
  examples: ['jasmine', 'taste-velvety', 'character-fresh'],
};

export const wheels = {
  minimal: {
    version: 'minimal-r1',
    tree: study,
    examples: ['jasmine', 'sample-0-1', 'sample-3-9'],
  },
  room: { ...legacy, version: 'room-r1', style: 'classic' as const },
  lotus: { ...legacy, version: 'lotus-r1', style: 'lotus' as const },
};

export type Choice = keyof typeof wheels;
export const choices: Choice[] = ['minimal', 'room', 'lotus'];
export type SavedArtwork = { style: PremiumStyle; version: string };

const copy = {
  en: {
    removed: 'Removed when switching to',
    undo: 'Undo switch',
    wheel: 'Wheel',
    choose: 'Choose a wheel',
    premium: 'Premium wheels',
    back: 'All wheels',
    standard: 'Default',
    intro: 'Switching keeps the flavors both wheels share.',
    minimal: '144 aromas in 16 families',
    room: '120 aromas, plus taste, texture and character',
    lotus: 'T room flavors arranged as lotus petals',
    new: 'New tasting',
    switchHint: 'You can switch wheels until you save.',
    sample: 'Select a flavor on the wheel or try one of these.',
    saved: 'Saved with this wheel',
    admin: 'Default wheel',
    applies: 'Only new tastings use this default. Drafts and saved tastings keep their wheel.',
    current: 'Current default',
  },
  ua: {
    removed: 'Вилучено під час переходу на',
    undo: 'Скасувати зміну',
    wheel: 'Коло',
    choose: 'Виберіть коло',
    premium: 'Преміальні кола',
    back: 'Усі кола',
    standard: 'За замовчуванням',
    intro: 'Під час зміни кола спільні аромати зберігаються.',
    minimal: '144 аромати у 16 родинах',
    room: '120 ароматів, а також смак, текстура й характер',
    lotus: 'Аромати T room на пелюстках лотоса',
    new: 'Нова дегустація',
    switchHint: 'Коло можна змінювати до збереження.',
    sample: 'Виберіть відтінок на колі або спробуйте один із цих варіантів.',
    saved: 'Збережено з цим колом',
    admin: 'Коло за замовчуванням',
    applies:
      'Зміна діє лише для нових дегустацій. Чернетки та збережені дегустації зберігають своє коло.',
    current: 'Поточне коло за замовчуванням',
  },
  cs: {
    removed: 'Odebráno při změně na',
    undo: 'Vrátit změnu',
    wheel: 'Kolo',
    choose: 'Vyberte kolo',
    premium: 'Prémiová kola',
    back: 'Všechna kola',
    standard: 'Výchozí',
    intro: 'Při změně kola se společné vůně zachovají.',
    minimal: '144 vůní v 16 rodinách',
    room: '120 vůní, chuť, textura a charakter',
    lotus: 'Vůně z T room na okvětních lístcích lotosu',
    new: 'Nová degustace',
    switchHint: 'Kolo můžete změnit až do uložení.',
    sample: 'Zvolte odstín na kole nebo zkuste některý z těchto příkladů.',
    saved: 'Uloženo s tímto kolem',
    admin: 'Výchozí kolo',
    applies:
      'Nastavení platí jen pro nové degustace. Koncepty a uložené degustace si své kolo ponechají.',
    current: 'Aktuální výchozí kolo',
  },
};

export function useLabels() {
  const { t, i18n } = useTranslation();
  const language = languageFor(i18n.language).key;
  const names = { minimal: 'Minimalist', room: 'T room', lotus: t('styleGallery.lotus') };
  return { t, language, labels: copy[language], names };
}
