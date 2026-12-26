import type { ButtonProps } from '@/design-system/contracts';

export type SelectionAction = Omit<
  ButtonProps,
  'children' | 'type' | 'variant' | 'aria-pressed'
> & {
  label: string;
  active: boolean;
};
