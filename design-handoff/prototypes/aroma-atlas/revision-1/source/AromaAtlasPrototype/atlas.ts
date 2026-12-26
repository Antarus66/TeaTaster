// Disposable study, revision 1. One independently curated vocabulary across all plates.
// Sensory references (concepts only): tbrs.gov.tw/en/ws.php?id=3791 and 4868,
// Lee & Chambers, doi:10.1111/j.1745-459X.2007.00105.x. Neighbourhoods are design hypotheses.
// Inks and washes are illustration data, not application tokens or published catalog entries.
export type Plate = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type Locale = 'en' | 'ua';

export const editions = {
  A: [
    'Lotus folio',
    'Аркуш лотоса',
    'Read a petal from its tip inward. Pick a note or open the family by its name.',
    'Читайте пелюстку від кінчика до основи. Виберіть аромат або натисніть назву групи.',
  ],
  B: [
    'Star atlas',
    'Зоряний атлас',
    'Choose a constellation to see the names of its six stars. Pick a star or its aroma.',
    'Оберіть сузір’я. У центрі з’являться назви ароматів для кожної із шести зірок.',
  ],
  C: [
    'Bamboo slips',
    'Бамбукові планки',
    'Read down a slip. Follow the numbers across the river and back along the lower bank.',
    'Читайте згори вниз. Нумерація веде через річку й назад уздовж нижнього берега.',
  ],
  D: [
    'Mountain fan',
    'Гірське віяло',
    'Choose a fold, then pick a note on either side of the silk tassel.',
    'Оберіть складку, а тоді аромат обабіч шовкової китиці.',
  ],
  E: [
    'Porcelain garden',
    'Порцеляновий сад',
    'Choose a painted saucer. Pick its notes from the bowl in the middle.',
    'Оберіть розписане блюдце. Виберіть аромати у центральній піалі.',
  ],
  F: [
    'Ink currents',
    'Течії туші',
    'Follow each brushstroke towards the lake. Pick a note directly or open a family at the rim.',
    'Простежте мазок до озера. Виберіть аромат або відкрийте групу на краю кола.',
  ],
};

export type Note = { id: string; label: string; wash: string };
export type Family = {
  id: number;
  name: string;
  ink: string;
  wash: string;
  notes: Note[];
};

type Entry = [string, string, string, string, string, string];

const aromas: Entry[] = [
  [
    'Leaf',
    'Листя',
    '#506839',
    '#afbf87',
    'Cut grass|Pea shoots|Spinach|Green bean|Asparagus|Cucumber',
    'Трава|Паростки гороху|Шпинат|Квасоля|Спаржа|Огірок',
  ],
  [
    'Herbs',
    'Трави',
    '#2f695a',
    '#8db6a2',
    'Parsley|Dill|Basil|Shiso|Mint|Lemon balm',
    'Петрушка|Кріп|Базилік|Шісо|М’ята|Меліса',
  ],
  [
    'Flowers',
    'Квіти',
    '#8b4857',
    '#d2a3ae',
    'Lilac|Orchid|Jasmine|Magnolia|Osmanthus|Neroli',
    'Бузок|Орхідея|Жасмин|Магнолія|Османтус|Неролі',
  ],
  [
    'Citrus',
    'Цитрус',
    '#946118',
    '#e3bd6e',
    'Bergamot|Lime zest|Lemon|Pomelo|Yuzu|Mandarin',
    'Бергамот|Цедра лайма|Лимон|Помело|Юдзу|Мандарин',
  ],
  [
    'Fruit',
    'Фрукти',
    '#98462e',
    '#e09c7c',
    'Lychee|Pear|Peach|Apricot|Plum|Mulberry',
    'Лічі|Груша|Персик|Абрикос|Слива|Шовковиця',
  ],
  [
    'Nectar',
    'Нектар',
    '#93561d',
    '#dbac67',
    'Date|Raisin|Honeycomb|Cane sugar|Molasses|Maple',
    'Фінік|Родзинки|Стільники|Тростина|Меляса|Клен',
  ],
  [
    'Spice',
    'Прянощі',
    '#8b3932',
    '#ca8171',
    'Vanilla|Cassia|Star anise|Clove|Ginger|Pepper',
    'Ваніль|Касія|Бадьян|Гвоздика|Імбир|Перець',
  ],
  [
    'Roast',
    'Обсмажене',
    '#834528',
    '#bd8664',
    'Coffee|Cocoa|Rye crust|Malt|Barley|Puffed rice',
    'Кава|Какао|Житня скоринка|Солод|Ячмінь|Повітряний рис',
  ],
  [
    'Nuts',
    'Горіхи',
    '#735117',
    '#ceac72',
    'Sesame|Almond|Hazelnut|Chestnut|Pine nut|Walnut',
    'Кунжут|Мигдаль|Фундук|Каштан|Кедровий горіх|Волоський горіх',
  ],
  [
    'Wood',
    'Дерево',
    '#594337',
    '#af927c',
    'Oak|Cedar|Sandalwood|Cypress|Pine resin|Bamboo',
    'Дуб|Кедр|Сандал|Кипарис|Живиця|Бамбук',
  ],
  [
    'Earth',
    'Земля',
    '#65566a',
    '#aea0ac',
    'Dry leaves|Peat|Forest soil|Shiitake|Moss|Wet stone',
    'Сухе листя|Торф|Лісовий ґрунт|Шиїтаке|Мох|Мокрий камінь',
  ],
  [
    'Coast',
    'Берег',
    '#365e70',
    '#8daeb9',
    'Rain|Sea spray|Oyster shell|Kelp|Nori|Samphire',
    'Дощ|Морські бризки|Мушля|Ламінарія|Норі|Солерос',
  ],
];

function notes(prefix: string, names: string, wash: string): Note[] {
  return names.split('|').map((label, index) => ({ id: prefix + '-' + index, label, wash }));
}

export function vocabulary(locale: Locale) {
  const uk = locale === 'ua';
  const families: Family[] = aromas.map(([en, ua, ink, wash, english, ukrainian], id) => ({
    id,
    name: uk ? ua : en,
    ink,
    wash,
    notes: notes(String(id), uk ? ukrainian : english, wash),
  }));
  const taste = notes(
    'taste',
    uk ? 'Солодкий|Кислий|Солоний|Гіркий|Умамі' : 'Sweet|Sour|Salty|Bitter|Umami',
    '#e3cda5',
  );
  const feel = notes(
    'feel',
    uk ? 'Шовковистий|Густий|Терпкий|Легкий|Маслянистий' : 'Silky|Thick|Astringent|Light|Oily',
    '#bdd0c7',
  );

  return { families, taste, feel };
}
