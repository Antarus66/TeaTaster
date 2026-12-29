// Prototype edition 1. Botanical pigments belong to the fixture, independent of production versions.
export type Label = readonly [string, string, string];
export type Group = { name: Label; notes: Label[] };
export type Family = { name: Label; brief: Label; color: string; groups: Group[] };
export const families: Family[] = [
  {
    name: ['Green leaves & vegetables', 'Зелень та овочі', 'Zelené listy a zelenina'],
    brief: ['Greens', 'Зелень', 'Zeleň'],
    color: '#7ba977',
    groups: [
      {
        name: ['Green leaves', 'Зелене листя', 'Zelené listy'],
        notes: [
          ['Freshly cut grass', 'Свіжоскошена трава', 'Čerstvě sečená tráva'],
          ['Bamboo leaf', 'Лист бамбука', 'Bambusový list'],
          ['Crushed green leaves', 'Розтерте листя', 'Rozemnuté listy'],
        ],
      },
      {
        name: ['Garden vegetables', 'Городина', 'Zahradní zelenina'],
        notes: [
          ['Cucumber', 'Огірок', 'Okurka'],
          ['Green peas', 'Зелений горошок', 'Zelený hrášek'],
          ['Edamame', 'Едамаме', 'Edamame'],
          ['Asparagus', 'Спаржа', 'Chřest'],
        ],
      },
      {
        name: ['Cooked vegetables', 'Готові овочі', 'Vařená zelenina'],
        notes: [
          ['Steamed spinach', 'Парений шпинат', 'Dušený špenát'],
          ['Sweet corn', 'Цукрова кукурудза', 'Sladká kukuřice'],
          ['Roasted pumpkin', 'Печений гарбуз', 'Pečená dýně'],
        ],
      },
    ],
  },
  {
    name: ['Herbs & meadow', 'Трави та луки', 'Bylinky a louka'],
    brief: ['Herbs', 'Трави', 'Byliny'],
    color: '#92af5d',
    groups: [
      {
        name: ['Fresh herbs', 'Свіжі трави', 'Čerstvé bylinky'],
        notes: [
          ['Mint', 'М’ята', 'Máta'],
          ['Basil', 'Базилік', 'Bazalka'],
          ['Lemon balm', 'Меліса', 'Meduňka'],
          ['Lemongrass', 'Лемонграс', 'Citronová tráva'],
        ],
      },
      {
        name: ['Woody herbs', 'Деревні трави', 'Dřevnaté byliny'],
        notes: [
          ['Thyme', 'Чебрець', 'Tymián'],
          ['Rosemary', 'Розмарин', 'Rozmarýn'],
          ['Sage', 'Шавлія', 'Šalvěj'],
        ],
      },
      {
        name: ['Dried grasses', 'Сухі трави', 'Suché trávy'],
        notes: [
          ['Hay', 'Сіно', 'Seno'],
          ['Straw', 'Солома', 'Sláma'],
        ],
      },
    ],
  },
  {
    name: ['Floral', 'Квіти', 'Květiny'],
    brief: ['Floral', 'Квіти', 'Květy'],
    color: '#d37f94',
    groups: [
      {
        name: ['White flowers', 'Білі квіти', 'Bílé květy'],
        notes: [
          ['Jasmine', 'Жасмин', 'Jasmín'],
          ['Gardenia', 'Гарденія', 'Gardénie'],
          ['Lily', 'Лілія', 'Lilie'],
          ['Orange blossom', 'Цвіт апельсина', 'Pomerančový květ'],
        ],
      },
      {
        name: ['Garden flowers', 'Садові квіти', 'Zahradní květy'],
        notes: [
          ['Rose', 'Троянда', 'Růže'],
          ['Lilac', 'Бузок', 'Šeřík'],
          ['Violet', 'Фіалка', 'Fialka'],
          ['Lavender', 'Лаванда', 'Levandule'],
        ],
      },
      {
        name: ['Sweet blossoms', 'Медові квіти', 'Sladké květy'],
        notes: [
          ['Orchid', 'Орхідея', 'Orchidej'],
          ['Osmanthus', 'Османтус', 'Osmanthus'],
          ['Honeysuckle', 'Жимолость', 'Zimolez'],
          ['Elderflower', 'Цвіт бузини', 'Bezový květ'],
        ],
      },
    ],
  },
  {
    name: ['Fresh fruit', 'Свіжі фрукти', 'Čerstvé ovoce'],
    brief: ['Fresh fruit', 'Фрукти', 'Ovoce'],
    color: '#ea865d',
    groups: [
      {
        name: ['Citrus', 'Цитрусові', 'Citrusy'],
        notes: [
          ['Bergamot', 'Бергамот', 'Bergamot'],
          ['Grapefruit', 'Грейпфрут', 'Grapefruit'],
          ['Lemon', 'Лимон', 'Citron'],
          ['Lime', 'Лайм', 'Limetka'],
          ['Mandarin', 'Мандарин', 'Mandarinka'],
        ],
      },
      {
        name: ['Orchard fruit', 'Зерняткові', 'Jádroviny'],
        notes: [
          ['Apple', 'Яблуко', 'Jablko'],
          ['Pear', 'Груша', 'Hruška'],
        ],
      },
      {
        name: ['Stone fruit', 'Кісточкові', 'Peckoviny'],
        notes: [
          ['Apricot', 'Абрикос', 'Meruňka'],
          ['Cherry', 'Вишня', 'Třešeň'],
          ['Peach', 'Персик', 'Broskev'],
          ['Plum', 'Слива', 'Švestka'],
        ],
      },
      {
        name: ['Berries', 'Ягоди', 'Bobule'],
        notes: [
          ['Blackcurrant', 'Чорна смородина', 'Černý rybíz'],
          ['Raspberry', 'Малина', 'Malina'],
          ['Strawberry', 'Полуниця', 'Jahoda'],
        ],
      },
      {
        name: ['Grape & melon', 'Виноград і диня', 'Hrozny a meloun'],
        notes: [
          ['Muscat grape', 'Виноград мускат', 'Muškátový hrozen'],
          ['Honeydew melon', 'Медова диня', 'Medový meloun'],
        ],
      },
      {
        name: ['Tropical fruit', 'Тропічні фрукти', 'Tropické ovoce'],
        notes: [
          ['Longan', 'Лонган', 'Longan'],
          ['Lychee', 'Лічі', 'Liči'],
          ['Mango', 'Манго', 'Mango'],
          ['Pineapple', 'Ананас', 'Ananas'],
        ],
      },
    ],
  },
  {
    name: ['Dried & cooked fruit', 'Сушені й варені фрукти', 'Sušené a vařené ovoce'],
    brief: ['Dried fruit', 'Сухофрукти', 'Suš. ovoce'],
    color: '#bb6375',
    groups: [
      {
        name: ['Dried fruit', 'Сухофрукти', 'Sušené ovoce'],
        notes: [
          ['Raisin', 'Родзинки', 'Rozinka'],
          ['Prune', 'Чорнослив', 'Sušená švestka'],
          ['Dried apricot', 'Курага', 'Sušená meruňka'],
          ['Dried fig', 'Сушений інжир', 'Sušený fík'],
          ['Dried jujube', 'Сушений унабі', 'Sušená jujuba'],
          ['Date', 'Фінік', 'Datle'],
        ],
      },
      {
        name: ['Cooked fruit', 'Готові фрукти', 'Vařené ovoce'],
        notes: [
          ['Stewed apple', 'Тушковане яблуко', 'Dušené jablko'],
          ['Plum jam', 'Сливове варення', 'Švestkový džem'],
          ['Candied orange peel', 'Апельсинові цукати', 'Kandovaná kůra'],
        ],
      },
    ],
  },
  {
    name: ['Honey & sugar', 'Мед і цукор', 'Med a cukr'],
    brief: ['Honey', 'Мед', 'Med'],
    color: '#e6ad3b',
    groups: [
      {
        name: ['Honey', 'Мед', 'Med'],
        notes: [
          ['Light honey', 'Світлий мед', 'Světlý med'],
          ['Dark honey', 'Темний мед', 'Tmavý med'],
        ],
      },
      {
        name: ['Cane sugar', 'Тростинний цукор', 'Třtinový cukr'],
        notes: [
          ['Sugarcane', 'Цукрова тростина', 'Cukrová třtina'],
          ['Brown sugar', 'Коричневий цукор', 'Hnědý cukr'],
          ['Molasses', 'Меляса', 'Melasa'],
        ],
      },
      {
        name: ['Caramelized sugar', 'Карамелізація', 'Karamelizace'],
        notes: [
          ['Caramel', 'Карамель', 'Karamel'],
          ['Burnt sugar', 'Палений цукор', 'Přepálený cukr'],
        ],
      },
    ],
  },
  {
    name: ['Cream & cocoa', 'Вершки й какао', 'Smetana a kakao'],
    brief: ['Cream', 'Вершки', 'Smetana'],
    color: '#c8926e',
    groups: [
      {
        name: ['Dairy', 'Молочні', 'Mléčné výrobky'],
        notes: [
          ['Milk', 'Молоко', 'Mléko'],
          ['Cream', 'Вершки', 'Smetana'],
          ['Butter', 'Вершкове масло', 'Máslo'],
          ['Yogurt', 'Йогурт', 'Jogurt'],
        ],
      },
      {
        name: ['Chocolate', 'Шоколад', 'Čokoláda'],
        notes: [
          ['Cocoa powder', 'Какао-порошок', 'Kakaový prášek'],
          ['Dark chocolate', 'Чорний шоколад', 'Hořká čokoláda'],
          ['Milk chocolate', 'Молочний шоколад', 'Mléčná čokoláda'],
        ],
      },
      {
        name: ['Desserts', 'Десерти', 'Dezerty'],
        notes: [
          ['Vanilla', 'Ваніль', 'Vanilka'],
          ['Custard', 'Заварний крем', 'Žloutkový krém'],
        ],
      },
    ],
  },
  {
    name: ['Nuts & seeds', 'Горіхи й насіння', 'Ořechy a semínka'],
    brief: ['Nuts', 'Горіхи', 'Ořechy'],
    color: '#bd8548',
    groups: [
      {
        name: ['Nuts', 'Горіхи', 'Ořechy'],
        notes: [
          ['Almond', 'Мигдаль', 'Mandle'],
          ['Hazelnut', 'Фундук', 'Lískový ořech'],
          ['Walnut', 'Волоський горіх', 'Vlašský ořech'],
          ['Pine nut', 'Кедровий горіх', 'Piniový ořech'],
          ['Roasted chestnut', 'Печений каштан', 'Pečený kaštan'],
        ],
      },
      {
        name: ['Seeds', 'Насіння', 'Semínka'],
        notes: [
          ['Roasted sesame', 'Смажений кунжут', 'Pražený sezam'],
          ['Sunflower seed', 'Соняшникове насіння', 'Slunečnicové semínko'],
          ['Pumpkin seed', 'Гарбузове насіння', 'Dýňové semínko'],
        ],
      },
    ],
  },
  {
    name: ['Grain & bakery', 'Злаки й випічка', 'Obilí a pečivo'],
    brief: ['Grain', 'Злаки', 'Obilí'],
    color: '#ccac60',
    groups: [
      {
        name: ['Grains', 'Злаки', 'Obiloviny'],
        notes: [
          ['Steamed rice', 'Рис на парі', 'Dušená rýže'],
          ['Rice porridge', 'Рисова каша', 'Rýžová kaše'],
          ['Malt', 'Солод', 'Slad'],
          ['Oats', 'Овес', 'Oves'],
        ],
      },
      {
        name: ['Toasted grains', 'Смажені злаки', 'Pražené obilí'],
        notes: [
          ['Toasted rice', 'Смажений рис', 'Pražená rýže'],
          ['Roasted barley', 'Смажений ячмінь', 'Pražený ječmen'],
        ],
      },
      {
        name: ['Bakery', 'Випічка', 'Pečivo'],
        notes: [
          ['Bread crust', 'Хлібна скоринка', 'Chlebová kůrka'],
          ['Biscuit', 'Печиво', 'Sušenka'],
          ['Sourdough bread', 'Хліб на заквасці', 'Kváskový chléb'],
        ],
      },
    ],
  },
  {
    name: ['Spices', 'Прянощі', 'Koření'],
    brief: ['Spices', 'Прянощі', 'Koření'],
    color: '#bf6740',
    groups: [
      {
        name: ['Warm spices', 'Теплі спеції', 'Hřejivé koření'],
        notes: [
          ['Cinnamon', 'Кориця', 'Skořice'],
          ['Clove', 'Гвоздика', 'Hřebíček'],
          ['Nutmeg', 'Мускатний горіх', 'Muškátový oříšek'],
        ],
      },
      {
        name: ['Pungent spices', 'Гострі спеції', 'Ostré koření'],
        notes: [
          ['Ginger', 'Імбир', 'Zázvor'],
          ['Black pepper', 'Чорний перець', 'Černý pepř'],
        ],
      },
      {
        name: ['Aromatic spices', 'Запашні спеції', 'Aromatické koření'],
        notes: [
          ['Cardamom', 'Кардамон', 'Kardamom'],
          ['Star anise', 'Бадьян', 'Badyán'],
          ['Licorice root', 'Корінь солодки', 'Kořen lékořice'],
        ],
      },
    ],
  },
  {
    name: ['Wood & resin', 'Деревина й смола', 'Dřevo a pryskyřice'],
    brief: ['Wood', 'Дерево', 'Dřevo'],
    color: '#987050',
    groups: [
      {
        name: ['Timber', 'Деревина', 'Dřevo'],
        notes: [
          ['Cedar', 'Кедр', 'Cedr'],
          ['Oak', 'Дуб', 'Dub'],
          ['Sandalwood', 'Сандал', 'Santalové dřevo'],
          ['Wet wood', 'Мокра деревина', 'Mokré dřevo'],
        ],
      },
      {
        name: ['Resinous & cooling', 'Смолисті й свіжі', 'Pryskyřičné tóny'],
        notes: [
          ['Pine needles', 'Соснова хвоя', 'Borové jehličí'],
          ['Pine resin', 'Соснова смола', 'Borová pryskyřice'],
          ['Camphor', 'Камфора', 'Kafr'],
          ['Eucalyptus', 'Евкаліпт', 'Eukalyptus'],
        ],
      },
    ],
  },
  {
    name: ['Forest floor & soil', 'Лісова підстилка й ґрунт', 'Lesní půda a zemina'],
    brief: ['Forest', 'Ліс', 'Les'],
    color: '#71947a',
    groups: [
      {
        name: ['Woodland', 'Лісові', 'Les'],
        notes: [
          ['Moss', 'Мох', 'Mech'],
          ['Fallen leaves', 'Опале листя', 'Spadané listí'],
          ['Mushroom', 'Гриби', 'Houby'],
        ],
      },
      {
        name: ['Earth', 'Землисті', 'Zemina'],
        notes: [
          ['Damp soil', 'Волога земля', 'Vlhká zemina'],
          ['Wet clay', 'Мокра глина', 'Mokrý jíl'],
          ['Rain on dry soil', 'Земля після дощу', 'Půda po dešti'],
        ],
      },
    ],
  },
  {
    name: ['Stone & metal', 'Камінь і метал', 'Kámen a kov'],
    brief: ['Mineral', 'Мінерали', 'Minerály'],
    color: '#7795ab',
    groups: [
      {
        name: ['Stone', 'Камінь', 'Kámen'],
        notes: [
          ['Wet stone', 'Мокрий камінь', 'Mokrý kámen'],
          ['Flint', 'Кремінь', 'Pazourek'],
          ['Chalk', 'Крейда', 'Křída'],
        ],
      },
      {
        name: ['Metal', 'Метал', 'Kov'],
        notes: [
          ['Iron', 'Залізо', 'Železo'],
          ['Copper', 'Мідь', 'Měď'],
        ],
      },
    ],
  },
  {
    name: ['Marine & savory', 'Море й пікантні ноти', 'Mořské a slané tóny'],
    brief: ['Marine', 'Море', 'Moře'],
    color: '#519b9f',
    groups: [
      {
        name: ['Seaweed', 'Водорості', 'Mořské řasy'],
        notes: [
          ['Nori', 'Норі', 'Nori'],
          ['Kelp', 'Ламінарія', 'Kombu'],
        ],
      },
      {
        name: ['Seafood', 'Морепродукти', 'Mořské plody'],
        notes: [
          ['Dried fish', 'Сушена риба', 'Sušená ryba'],
          ['Dried shrimp', 'Сушені креветки', 'Sušené krevety'],
        ],
      },
      {
        name: ['Savory foods', 'Пікантні страви', 'Slané pokrmy'],
        notes: [
          ['Vegetable broth', 'Овочевий бульйон', 'Zeleninový vývar'],
          ['Miso', 'Місо', 'Miso'],
          ['Soy sauce', 'Соєвий соус', 'Sójová omáčka'],
        ],
      },
    ],
  },
  {
    name: ['Roast & smoke', 'Обсмаження й дим', 'Pražení a kouř'],
    brief: ['Roast', 'Смажене', 'Pražení'],
    color: '#a26558',
    groups: [
      {
        name: ['Dark roast', 'Темне обсмаження', 'Tmavé pražení'],
        notes: [
          ['Coffee', 'Кава', 'Káva'],
          ['Roasted chicory', 'Смажений цикорій', 'Pražená čekanka'],
        ],
      },
      {
        name: ['Smoke', 'Дим', 'Kouř'],
        notes: [
          ['Pine smoke', 'Сосновий дим', 'Borový kouř'],
          ['Incense smoke', 'Дим пахощів', 'Kouř kadidla'],
          ['Campfire smoke', 'Дим багаття', 'Kouř ohně'],
        ],
      },
      {
        name: ['Charred notes', 'Обвуглені ноти', 'Zuhelnatělé tóny'],
        notes: [
          ['Charcoal', 'Деревне вугілля', 'Dřevěné uhlí'],
          ['Ash', 'Попіл', 'Popel'],
          ['Charred wood', 'Обгоріла деревина', 'Ohořelé dřevo'],
        ],
      },
    ],
  },
  {
    name: ['Aged & fermented', 'Витримка й ферментація', 'Zrání a kvašení'],
    brief: ['Aged', 'Витримка', 'Zrání'],
    color: '#94718c',
    groups: [
      {
        name: ['Aged & stored', 'Витримка', 'Zrání'],
        notes: [
          ['Old timber', 'Стара деревина', 'Staré dřevo'],
          ['Old books', 'Старі книги', 'Staré knihy'],
          ['Leather', 'Шкіра', 'Kůže'],
          ['Cured tobacco', 'Сушений тютюн', 'Sušený tabák'],
          ['Damp cellar', 'Вологий льох', 'Vlhký sklep'],
        ],
      },
      {
        name: ['Fermentation', 'Ферментація', 'Kvašení'],
        notes: [
          ['Yeast', 'Дріжджі', 'Kvasnice'],
          ['Rice wine', 'Рисове вино', 'Rýžové víno'],
          ['Red wine', 'Червоне вино', 'Červené víno'],
          ['Apple cider', 'Яблучний сидр', 'Jablečný cider'],
        ],
      },
    ],
  },
];

export const notes = families.flatMap((family) => [
  family.name,
  ...family.groups.flatMap((group) => [group.name, ...group.notes]),
]);
export function parent(label: Label) {
  return families.find(
    (f) => f.name === label || f.groups.some((g) => g.name === label || g.notes.includes(label)),
  )!;
}
export function lookup(name: string) {
  return notes.find((label) => label[0] === name)!;
}
export function related(label: Label, other: Label) {
  const f = parent(label);

  if (parent(other) !== f) return false;

  return (
    label === other ||
    label === f.name ||
    other === f.name ||
    f.groups.some(
      (g) =>
        (label === g.name && g.notes.includes(other)) ||
        (other === g.name && g.notes.includes(label)),
    )
  );
}
export type Edition = 'silk' | 'garden' | 'porcelain';
export type WheelProps = {
  edition: Edition;
  overview?: { visible: boolean; show: () => void };
  lang: 0 | 1 | 2;
  family: Family;
  group: Group;
  picks: Label[];
  open: (family: Family, group?: Group) => void;
  pick: (label: Label) => void;
};
