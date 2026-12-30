import { mix } from '@/shared/models/profile';
import {
  wall,
  type Section,
} from '@/design-system/wheels/designs/Shino/profile/kiln/body/contours';

export type Ring = Section & { gap: number; depth: number };

function thickness(radius: number) {
  return Math.min(12, radius * 0.21);
}

// Follow the outside up to the rolled lip. Only a measured edge has gap zero.
// Depth measures shadow inside the cup independently of the measurement field.
export function cup(sections: Section[]): Ring[] {
  const crown = sections[sections.length - 1];
  const outside = wall(sections);
  const rings: Ring[] = outside.map((row) => ({ ...row, depth: 0 }));
  rings.push({ ...crown, gap: 0, depth: 0 });
  const rimHeight = crown.height + 21;

  for (let j = 1; j <= 10; j++) {
    const t = j / 10;
    rings.push({
      radii: crown.radii.map((r) => r * (1 + 0.07 * t * t)),
      height: crown.height + 21 * t,
      gap: Math.max(0.5, Math.min(t, 1 - t) * 26),
      depth: 0,
    });
  }

  const lip = rings[rings.length - 1].radii;
  const outerCount = rings.length;

  for (let j = 1; j <= 10; j++) {
    const arc = (Math.PI * j) / 10;
    rings.push({
      radii: lip.map((r) => r - thickness(r) * (0.5 - 0.5 * Math.cos(arc))),
      height: rimHeight + 5 * Math.sin(arc),
      gap: 0.5 + 3 * Math.sin(arc),
      depth: 0,
    });
  }

  // Inset the wall at each actual height. Clip the lowest span at the floor,
  // including for a single ground-level measurement or a raised session.
  const floor = sections[0].height + Math.min(14, (rimHeight - sections[0].height) / 3);

  for (let j = outerCount - 2; j >= 0; j--) {
    const row = rings[j];
    const above = rings[j + 1];
    const height = Math.max(floor, row.height);
    const u = (height - row.height) / (above.height - row.height);
    const radii = row.radii.map((r, i) => {
      const radius = mix(r, above.radii[i], u);
      return radius - thickness(radius);
    });
    const below = rimHeight - height;
    rings.push({
      radii,
      height,
      gap: Math.min(70, below),
      depth: Math.min(1, below / 21) + Math.max(0, below - 21) / 48,
    });

    if (height === floor) break;
  }

  return rings;
}
