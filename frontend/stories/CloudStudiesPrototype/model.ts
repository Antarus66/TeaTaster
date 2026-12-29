import { profileGeometry } from '@/shared/models/profile';
import type { ProfileGroup, ProfilePoint, Selection } from '@/shared/types/profile';
import { matches } from '@/design-system/profile/projection/projection';
import { flowingTree } from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { glazedCup } from '@stories/profile/glazedCup';

export const sample: readonly ProfileGroup[] = glazedCup.groups;
export const aromas = flowingTree.leaves();
export const byId = new Map(aromas.map((a) => [a.id, a]));
export function labels(language: string) {
  const index = language === 'ua' ? 1 : language === 'cs' ? 2 : 0;
  const choose = (en: string, ua: string, cs: string) => [en, ua, cs][index];
  return {
    title: choose('Sea of mist', 'Море туману', 'Moře mlhy'),
    description: choose(
      'Nearby aromas merge into a bank of mist. Each infusion adds another billowing crest.',
      'Близькі аромати зливаються в туман. Кожен пролив додає нову хвилю хмар.',
      'Blízké vůně splývají v mlhu. Každý nálev přidá další vlnu mraků.',
    ),
    wheel: choose('Cloudy Mountains', 'Хмарні гори', 'Oblačné hory'),
    together: choose('Compare', 'Порівняти', 'Porovnat'),
    reset: choose('Restore sample', 'Відновити приклад', 'Obnovit vzorek'),
    add: choose('Add an aroma', 'Додати аромат', 'Přidat vůni'),
    remove: choose('Remove', 'Прибрати', 'Odebrat'),
    picks: choose(
      'Edit a score from 1 to 5, or clear it. Select a name or infusion to see it alone.',
      'Змініть оцінку від 1 до 5 або приберіть її. Виберіть назву чи номер, щоб переглянути окремо.',
      'Změňte sílu od 1 do 5 nebo ji vymažte. Vyberte název či číslo pro samostatné zobrazení.',
    ),
    measure: choose(
      'Distance shows intensity',
      'Відстань показує інтенсивність',
      'Vzdálenost ukazuje intenzitu',
    ),
    height: choose(
      'One cloud layer per infusion',
      'Один шар хмар на кожен пролив',
      'Jedna vrstva mraků na nálev',
    ),
    tea: choose('Spring Mist · Oolong', 'Весняний туман · Улун', 'Jarní mlha · Oolong'),
  };
}

export type Mark = ProfilePoint & { color: string; name: string };
export type Layer = { height: number; number: number; points: Mark[] };
export function observations(
  groups: readonly ProfileGroup[],
  selection: Selection,
  language: string,
): Layer[] {
  const { planes } = profileGeometry(
    { tree: flowingTree, tracking: true, groups },
    'cloudy-mountains',
  );
  return planes.map(({ height, number, points }) => ({
    height,
    number: number ?? 1,
    points: points
      .filter((p) => matches(selection, p))
      .map((p) => {
        const a = byId.get(p.id)!;
        return { ...p, color: a.getColor(), name: a.label(language) };
      }),
  }));
}

// A single pen can outline the outer edge for each bearing. All observations
// (including coincident ones) remain in the drawing and in the score table.
export function crowns(points: Mark[]) {
  const tips = new Map<string, Mark>();

  for (const p of points) if ((tips.get(p.id)?.level ?? 0) < p.level) tips.set(p.id, p);

  return [...tips.values()].sort((a, b) => a.angle - b.angle);
}
