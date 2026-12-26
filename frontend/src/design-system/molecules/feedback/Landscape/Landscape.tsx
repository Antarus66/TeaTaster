import type { LandscapeScene } from '@/design-system/contracts';

import styles from '@/design-system/molecules/feedback/Landscape/Landscape.module.css';

export function Landscape({ scene }: { scene: LandscapeScene }) {
  return <span aria-hidden="true" data-landscape={scene} className={styles.art} />;
}
