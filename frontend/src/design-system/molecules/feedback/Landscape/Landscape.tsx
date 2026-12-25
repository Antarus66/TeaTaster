import type { LandscapeScene } from '../../../contracts';

import styles from './Landscape.module.css';

export function Landscape({ scene }: { scene: LandscapeScene }) {
  return <span aria-hidden="true" data-landscape={scene} className={styles.art} />;
}
