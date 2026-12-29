import type { ReactNode, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Aroma } from '@/shared/models/wheel';
import type { Drawing } from '@/design-system/wheels/designs/GlazedCup/Flowing/types';
import { Target } from '@/design-system/wheels/designs/GlazedCup/Flowing/controls/Target';

type NoteProps = {
  chart: Drawing;
  node: Aroma;
  angle?: number;
  children: ReactNode;
};

export function Note({ chart, node, angle, children }: NoteProps) {
  const { choices, inspection, language } = chart;
  const { selected, onPick, onPreview, onLeave } = choices;
  const { t } = useTranslation();
  const active = selected.includes(node.id);
  const label = node.label(language);
  const detail = angle === undefined;
  function pick(trigger: SVGGElement) {
    if (!detail) inspection?.open(node.parent.id, trigger);

    onPick?.(node);
  }

  function preview(event: SyntheticEvent<SVGGElement>) {
    onPreview?.(node, event.currentTarget);
  }

  return (
    <Target
      tier={detail ? 'detail' : 'note'}
      angle={angle}
      tabStop={!detail}
      active={active}
      id={node.id}
      color={node.getColor()}
      label={!onPick && active ? t('ui.selected', { label }) : label}
      activate={onPick ? pick : undefined}
      preview={onPreview ? preview : undefined}
      leave={onLeave}
    >
      {children}
    </Target>
  );
}
