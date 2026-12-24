import type { ButtonProps } from '../contracts';

export type SelectionAction = Omit<
  ButtonProps,
  'children' | 'type' | 'variant' | 'aria-pressed'
> & {
  label: string;
  active: boolean;
};
