import { Button } from '@/design-system';
import type { Plate } from '@stories/AromaAtlasPrototype/atlas';
import type { Variation } from '@stories/AromaAtlasPrototype/views/evolution/paint';
import s from '@stories/AromaAtlasPrototype/views/evolution/Chooser.module.css';

const descriptions = {
  A: [
    [
      'Open blooms',
      'Квіти',
      'Each petal reaches the measured strength of one aroma.',
      'Пелюстка сягає рівня інтенсивності аромату.',
      'M16 28Q-2 23 2 10Q12 11 16 28Q10 10 16 3Q23 11 16 28Q20 11 30 10Q32 23 16 28Z',
    ],
    [
      'Floating leaves',
      'Листя',
      'Read each infusion as a leaf dotted with drops of tea.',
      'Краплі на кожному листку показують аромати проливу.',
      'M28 12A14 9 0 1 0 29 18L15 15ZM7 23Q16 31 26 23M10 12h1M19 11h1M12 19h1',
    ],
    [
      'Silk lantern',
      'Ліхтар',
      'Follow the coloured tips along six tiers of folded silk.',
      'Кольорові кінчики розташовані на шести ярусах шовку.',
      'M10 4H22M10 28H22M11 5Q-4 16 11 27H21Q36 16 21 5ZM14 5Q6 16 14 27M18 5Q26 16 18 27M4 16H28',
    ],
  ],
  F: [
    [
      'Brush wakes',
      'Мазки',
      'Follow a brushstroke from its curl to the aroma at its tip.',
      'Від завитка простежте мазок до аромату на кінчику.',
      'M2 19C9-6 33 2 26 16Q21 23 15 15Q37 19 29 29M3 24Q7 7 19 11Q10 10 14 20',
    ],
    [
      'Waterfall',
      'Водоспад',
      'Each stream branches from the same falling sheet of ink.',
      'Від спільного потоку туші відходять струмки ароматів.',
      'M3 8Q28-6 20 15T30 24M5 13Q19 3 14 15T23 28M3 18Q10 9 8 19T13 29',
    ],
    [
      'Ripple pools',
      'Брижі',
      'Each pool echoes the outline of its 2D taste profile.',
      'Кола на воді повторюють контур смакового профілю.',
      'M2 19a14 7 0 1 0 28 0a14 7 0 1 0-28 0M7 18a9 4 0 1 0 18 0a9 4 0 1 0-18 0M16 4Q9 15 16 15Q23 15 16 4',
    ],
  ],
  D: [
    [
      'Paper folds',
      'Складки',
      'A fan opens from the hinge to each measured tip.',
      'Віяло розкривається від осі до кожної позначки.',
      'M2 12Q16-2 30 12L16 28ZM9 8L16 28V5M23 8L16 28',
    ],
    [
      'Painted peaks',
      'Вершини',
      'Each summit marks an aroma. Stronger notes sit farther out.',
      'Вершина — аромат. Сильніші ноти далі від центру.',
      'M1 26L12 6L23 26ZM16 13L23 9L31 26H21M6 17L11 14L14 17L17 15M23 4h1',
    ],
    [
      'Silk tassels',
      'Китиці',
      'A knot marks each aroma. Longer tassels indicate more intensity.',
      'Вузол позначає аромат. Довші китиці означають сильніші ноти.',
      'M2 9Q14 2 30 9L16 15ZM8 12V20M5 27L8 20L11 27M16 15V22M13 30L16 22L19 30M24 12V17M21 25L24 17L27 25',
    ],
  ],
  G: [
    [
      'Tea bowls',
      'Піали',
      'Compare the aromas in six shallow bowls of celadon.',
      'Порівнюйте аромати в шести селадонових піалах.',
      'M3 11a13 5 0 1 0 26 0a13 5 0 1 0-26 0M3 11Q7 32 23 23L29 11M11 27H21',
    ],
    [
      'Carved seals',
      'Печатки',
      'Each coloured seal holds a single aroma and its strength.',
      'Кожна кольорова печатка позначає аромат та його силу.',
      'M5 12V24Q16 31 27 24V12M5 12a11 6 0 1 0 22 0a11 6 0 1 0-22 0M5 20Q16 26 27 20M12 12L16 10L20 12L16 14Z',
    ],
    [
      'Glazed vase',
      'Ваза',
      'The glaze follows average strength. Dots show individual scores.',
      'Полива показує середню силу, точки — окремі оцінки.',
      'M10 3H22Q16 9 23 14Q33 25 21 29H11Q-1 25 9 14Q16 9 10 3M10 12H22M6 19L13 22L20 17L26 21M13 22L16 28',
    ],
  ],
  H: [
    [
      'Orrery',
      'Орбіти',
      'Five orbits show strength. A moon marks each infusion.',
      'П’ять орбіт показують силу. Місяць позначає пролив.',
      'M1 17a15 7 0 1 0 30 0a15 7 0 1 0-30 0M10 14a6 6 0 1 0 12 0a6 6 0 1 0-12 0M22 22a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
    ],
    [
      'Star globe',
      'Зорі',
      'Gold threads join the same aroma across consecutive infusions.',
      'Золоті нитки з’єднують той самий аромат у сусідніх проливах.',
      'M2 16a14 14 0 1 0 28 0a14 14 0 1 0-28 0M6 19L12 10L22 15L17 22ZM11 6V14M8 10H16M19 15H25M22 12V18',
    ],
    [
      'Moon gates',
      'Брами',
      'Six moon gates turn around the scale, one per infusion.',
      'Шість місячних брам позначають послідовність проливів.',
      'M2 18a11 11 0 1 0 22 0a11 11 0 1 0-22 0M17 8Q14 20 26 21Q37 10 24 3Q17 2 12 7',
    ],
  ],
  I: [
    [
      'Bamboo grove',
      'Гай',
      'A stalk grows upward when the same aroma returns.',
      'Стебло росте вгору, коли той самий аромат зберігається.',
      'M12 30L14 3M16 30L18 3M11 19H17M12 9H19M17 15Q18 7 29 6Q25 14 17 15M12 23Q4 22 3 12Q11 16 12 23',
    ],
    [
      'Bound slips',
      'Планки',
      'Count the cuts in each bamboo slip to read its strength.',
      'Кількість рисок на бамбуковій планці показує силу.',
      'M3 6H9V25H3ZM13 3H19V29H13ZM23 7H29V22H23ZM1 11H31M1 20H31',
    ],
    [
      'Basket weave',
      'Плетіння',
      'Each woven rim holds the knots of one infusion.',
      'Вузлики одного проливу лежать уздовж плетеного обідка.',
      'M3 6H29L25 26H7ZM4 10L16 26M11 6L25 24M21 6L27 14M27 8L13 26M20 6L6 22M11 6L5 14',
    ],
  ],
};
const versions: Variation[] = [1, 2, 3];
export type Options = {
  variant: Variation;
  choose: (version: Variation) => void;
  playing: boolean;
  play: () => void;
};
type Props = Options & { plate: Plate; uk: boolean };

export function Chooser({ plate, uk, variant, choose, playing, play }: Props) {
  const rows = descriptions[plate];
  const buttons = versions.map((key) => {
    const item = rows[key - 1];
    const change = () => choose(key);
    return (
      <Button
        key={key}
        variant="quiet"
        className={s.item}
        data-model={plate + key}
        aria-pressed={variant === key}
        onClick={change}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 32 32"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeWidth="1.55"
        >
          <path d={item[4]} />
        </svg>
        <span>{item[uk ? 1 : 0]}</span>
      </Button>
    );
  });
  return (
    <div className={s.group}>
      <div className={s.options} role="group" aria-label={uk ? 'Форма діаграми' : 'Chart design'}>
        {buttons}
      </div>
      <div className={s.notes}>
        <span aria-live="polite">{rows[variant - 1][uk ? 3 : 2]}</span>
        <Button
          variant="quiet"
          className={s.play}
          data-play=""
          onClick={play}
          aria-pressed={playing}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M3 2h3v12H3zM10 2h3v12h-3z' : 'M3 1L15 8L3 15Z'} />
          </svg>
          {playing ? (uk ? 'Пауза' : 'Pause') : uk ? 'Проливи' : 'Play infusions'}
        </Button>
      </div>
    </div>
  );
}
