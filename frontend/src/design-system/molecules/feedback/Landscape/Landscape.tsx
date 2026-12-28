import type { LandscapeScene } from '@/design-system/contracts';
import { classes } from '@/design-system/utils/classes';

import styles from '@/design-system/molecules/feedback/Landscape/Landscape.module.css';

export function Landscape({ scene, feathered }: { scene: LandscapeScene; feathered?: boolean }) {
  const className = classes(styles.art, feathered && styles.feathered);
  return <span aria-hidden="true" data-landscape={scene} className={className} />;
}
