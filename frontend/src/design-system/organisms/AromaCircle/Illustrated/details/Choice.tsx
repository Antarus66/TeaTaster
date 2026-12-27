import type { KeyboardEvent, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Aroma } from '@/shared/models/wheel';
import type { Family, Plate } from '@/design-system/organisms/AromaCircle/Illustrated/families';
import s from '@/design-system/organisms/AromaCircle/Illustrated/Illustrated.module.css';

export function Choice({
  plate,
  family,
  node,
  transform,
  children,
}: {
  plate: Plate;
  family: Family;
  node: Aroma;
  transform?: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const label = node.label(plate.language);
  const active = plate.selected.includes(node.id);
  const choose = () => plate.onPick?.(node);
  function press(event: KeyboardEvent<SVGGElement>) {
    if (!plate.onPick || !['Enter', ' '].includes(event.key)) return;

    event.preventDefault();
    choose();
  }
  return (
    <g
      transform={transform}
      className={s.choice}
      data-ring={family.ring}
      data-id={node.id}
      data-selected={active}
      data-color={node.getColor()}
      role={plate.onPick ? 'button' : 'img'}
      aria-pressed={plate.onPick ? active : undefined}
      aria-label={!plate.onPick && active ? t('ui.selected', { label }) : label}
      tabIndex={plate.onPick ? 0 : undefined}
      onClick={choose}
      onKeyDown={press}
    >
      {children}
    </g>
  );
}
