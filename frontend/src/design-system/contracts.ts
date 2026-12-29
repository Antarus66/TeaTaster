import type { ComponentPropsWithRef as Props, ReactElement, ReactNode } from 'react';

import type { Intensity, Measurement } from '@/shared/types/tasting';

export type { Intensity, Measurement } from '@/shared/types/tasting';

export type ButtonProps = Props<'button'> & {
  variant?: 'primary' | 'secondary' | 'quiet' | 'icon';
  busy?: boolean;
};

export type Glyph =
  | 'GripVertical'
  | 'Menu'
  | 'X'
  | 'History'
  | 'Leaf'
  | 'Funnel'
  | 'Pencil'
  | 'Trash2'
  | 'ArchiveRestore'
  | 'Lock';

export type IconButtonProps = Omit<ButtonProps, 'variant'> & {
  glyph?: Glyph;
  compact?: boolean;
  'aria-label': string;
};

export type LinkProps = Props<'a'>;

export type TextProps = Props<'span'> & {
  tone?: 'body' | 'caption' | 'muted' | 'lead' | 'error';
};

export type HeadingProps = Props<'h2'> & {
  level?: 1 | 2 | 3 | 4;
  wordmark?: boolean;
  size?:
    | 'display'
    | 'page'
    | 'review'
    | 'phonePage'
    | 'empty'
    | 'card'
    | 'phoneCard'
    | 'sheet'
    | 'brand'
    | 'panel'
    | 'brewing';
};

type FieldDensity = { density?: 'compact' };
export type InputProps = Props<'input'> & FieldDensity;
export type CheckboxProps = Omit<Props<'input'>, 'type'>;
export type SelectProps = Props<'select'> & FieldDensity;
export type TextareaProps = Props<'textarea'> & FieldDensity;
export type AvatarProps = Props<'img'> & { alt: string };
export type StarProps = { filled: boolean };

export type ChipProps = Props<'span'> & {
  variant?: 'live' | 'history' | 'review' | 'filter';
  color?: string;
};

export type SliderPosition = 0 | Intensity;

export type IntensityHandle = {
  at: (x: number, y: number) => SliderPosition | undefined;
  focus: () => void;
};

type Strength = { intensity?: { value: Intensity; label: string } };

export type FlavorChipProps = {
  label: string;
  color: string;
  className?: string;
} & (
  | { variant: 'history'; onRemove?: never; removeLabel?: never; intensity?: never }
  | (Strength & { variant: 'review'; onRemove?: never; removeLabel?: never })
  | (Strength & {
      variant: 'live';
      id: string;
      infusion?: number;
      removeLabel: string;
      onRemove: (id: string, infusion?: number) => void;
    })
);

export type FilterChipProps = {
  criterion: string;
  value: string;
  removeLabel: string;
  onRemove: (criterion: string) => void;
  className?: string;
};

export type RatingProps = FieldDensity & {
  value: number | null;
  label: string;
  className?: string;
  unratedLabel?: string;
} & (
    | { readOnly?: true; onChange?: never; spaced?: boolean }
    | { readOnly?: false; spaced?: never; onChange: (value: number | null) => void }
  );

export type NumberStepperProps = {
  value: number;
  label: string;
  previousLabel: string;
  nextLabel: string;
  onChange: (value: number) => void;
};

export type FormFieldProps = {
  action?: ReactNode;
  label: ReactNode;
  error?: ReactNode;
  children: ReactElement<InputProps | SelectProps | TextareaProps>;
  className?: string;
};

export type InfusionSelectorProps = {
  numbers: number[];
  current: number;
  label: string;
  onChange: (value: number) => void;
};

export type InfusionRangesProps = {
  start: number;
  onChange: (start: number) => void;
  occupied: readonly boolean[];
  label: string;
  occupiedLabel: string;
};

export type InfusionGroupProps = {
  selection?: { label: string; onSelect: () => void };
  variant?: 'ruled';
  heading: ReactNode;
  children: ReactNode;
  current?: boolean;
  className?: string;
};

export type BrewingFieldsProps = {
  inline?: boolean;
  min?: number;
  title: string;
  fields: Measurement[];
  onChange: (key: string, value: string) => void;
};

export type BrewingSummaryProps = { fields: Measurement[]; empty: ReactNode };

export type MessageProps = {
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
};

export type WorkspaceLayoutProps = {
  left: ReactNode;
  children: ReactNode;
  right: ReactNode;
  className?: string;
};

export type LandscapeScene =
  | 'hills'
  | 'valley'
  | 'sail'
  | 'bridge'
  | 'pagoda'
  | 'bamboo'
  | 'terraces'
  | 'pine'
  | 'village'
  | 'plum';

export type ScrollPanelProps = {
  appearance?: 'woven' | 'rolled-paper' | 'pale-bamboo' | 'celadon-silk';
  title: string;
  children: ReactNode;
  toolbar?: ReactNode;
  decoration?: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
  hideTitle?: boolean;
  className?: string;
  ref?: Props<'section'>['ref'];
  tabIndex?: number;
};
