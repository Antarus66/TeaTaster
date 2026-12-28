import { useAppearance } from '@/design-system/profile/styles/appearance';
import { useShelfMount } from '@/design-system/organisms/AromaCircle/Shino/browser/ShelfScope';
import s from '@/design-system/organisms/AromaCircle/Shino/Shino.module.css';

export function ShinoShelf() {
  const attach = useShelfMount();
  const { style } = useAppearance();
  return style === 'shino' ? <div className={s.mount} ref={attach} /> : null;
}
