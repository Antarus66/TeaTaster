import { useAppearance } from '@/design-system/profile/styles/appearance';
import { useShelfMount } from '@/design-system/wheels/designs/Shino/wheel/Shino/browser/ShelfScope';
import s from '@/design-system/wheels/designs/Shino/wheel/Shino/Shino.module.css';

export function ShinoShelf() {
  const attach = useShelfMount();
  const { style } = useAppearance();
  return style === 'shino' ? <div className={s.mount} ref={attach} /> : null;
}
