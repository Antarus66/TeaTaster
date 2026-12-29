import { useTranslation } from 'react-i18next';

export function useLabels() {
  const { i18n, t } = useTranslation();
  const word = (en: string, ua: string, cs: string) =>
    i18n.language === 'ua' ? ua : i18n.language === 'cs' ? cs : en;
  return {
    admin: t('navbar.administration'),
    saving: word('Saving…', 'Збереження…', 'Ukládání…'),
    empty: word('No wheels yet.', 'Коліс ще немає.', 'Zatím žádná kola.'),
    unavailable: word(
      'Wheel management is unavailable.',
      'Керування колесами недоступне.',
      'Správa kol není dostupná.',
    ),
    loading: word('Loading wheels…', 'Завантаження коліс…', 'Načítání kol…'),
    retry: word('Check save', 'Перевірити збереження', 'Ověřit uložení'),
    unknown: word(
      'Save unconfirmed. Check again.',
      'Збереження не підтверджено. Перевірте ще раз.',
      'Uložení nebylo potvrzeno. Ověřte ho znovu.',
    ),
    conflict: word(
      'This wheel or collection changed. Cancel to see the current version.',
      'Колесо або колекція змінилися. Скасуйте зміни, щоб побачити поточну версію.',
      'Kolo nebo kolekce se změnily. Zrušte změny pro aktuální verzi.',
    ),
    invalid: word(
      'Could not save this wheel.',
      'Не вдалося зберегти колесо.',
      'Kolo se nepodařilo uložit.',
    ),
    default: word(
      'Choose another default wheel first.',
      'Спочатку виберіть інше основне колесо.',
      'Nejprve vyberte jiné výchozí kolo.',
    ),
    home: t('ui.tastings'),
    back: word('Back to tastings', 'До дегустацій', 'Zpět na degustace'),
    title: word('Create a wheel', 'Створити колесо', 'Vytvořit kolo'),
    newWheel: word('New wheel', 'Нове колесо', 'Nové kolo'),
    wheels: word('Wheels', 'Колеса', 'Kola'),
    cancel: word('Cancel', 'Скасувати', 'Zrušit'),
    changed: word('Unsaved', 'Не збережено', 'Neuloženo'),
    nameHint: word('e.g. Morning jasmine', 'Наприклад, Ранковий жасмин', 'Např. Ranní jasmín'),
    reuse: word(
      'Different wheels can share the same design and collection.',
      'Різні колеса можуть мати однаковий дизайн і колекцію.',
      'Více kol může mít stejný design i kolekci.',
    ),
    design: word('Design', 'Дизайн', 'Design'),
    collection: word('Collection', 'Колекція', 'Kolekce'),
    name: word('Wheel name', 'Назва колеса', 'Název kola'),
    free: word('Free', 'Безкоштовне', 'Zdarma'),
    premium: word('Premium', 'Преміум', 'Prémiové'),
    saved: word('Saved', 'Збережено', 'Uloženo'),
    save: word('Save changes', 'Зберегти зміни', 'Uložit změny'),
    disabled: word(
      'Hidden from the picker until enabled.',
      'Не з’явиться в переліку до ввімкнення.',
      'V nabídce se zobrazí až po zapnutí.',
    ),
    unsupported: word(
      'This design does not support this collection.',
      'Цей дизайн не підтримує цю колекцію.',
      'Tento design tuto kolekci nepodporuje.',
    ),
    badName: word('Enter a unique name.', 'Введіть унікальну назву.', 'Zadejte jedinečný název.'),
    pairing: word('Design and collection', 'Дизайн та колекція', 'Design a kolekce'),
    room: word(
      '120 aromas · 10 tastes and textures · 12 character notes',
      '120 ароматів · 10 смаків і текстур · 12 рис характеру',
      '120 vůní · 10 chutí a textur · 12 znaků',
    ),
    wheel: word(
      '128 aromas · 16 families · 32 subgroups',
      '128 ароматів · 16 родин · 32 підгрупи',
      '128 vůní · 16 skupin · 32 podskupin',
    ),
  };
}
