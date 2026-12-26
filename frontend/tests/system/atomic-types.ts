import type {
  ButtonProps,
  FlavorChipProps,
  IconButtonProps,
  RatingProps,
} from '@/design-system/contracts';
import type { Intensity } from '@/shared/types/tasting';

function accept<T>(value: T) {
  return value;
}

// @ts-expect-error Icon buttons require an accessible name.
accept<IconButtonProps>({});
// @ts-expect-error Unknown action.
accept<ButtonProps>({ variant: 'blue' });
// @ts-expect-error Readonly ratings cannot emit changes.
accept<RatingProps>({
  value: null,
  label: 'Rating',
  readOnly: true,
  onChange: () => {},
});

const base = {
  label: 'Rose',
  color: 'pink',
  removeLabel: 'Remove Rose',
  onRemove: () => {},
};

// @ts-expect-error Live choice requires stable identity.
accept<FlavorChipProps>({ ...base, variant: 'live' });
// @ts-expect-error Informative choice cannot remove.
accept<FlavorChipProps>({ ...base, variant: 'review' });
accept<(Intensity | undefined)[]>([undefined, 1, 2, 3, 4, 5]);
// @ts-expect-error The slider reset position is never persisted.
accept<Intensity>(0);
// @ts-expect-error No strengths above five.
accept<Intensity>(6);
// @ts-expect-error Strengths are discrete.
accept<Intensity>(2.5);
accept<FlavorChipProps>({
  variant: 'history',
  label: 'Tea',
  color: 'pink',
  // @ts-expect-error History combines occurrences and has no single strength.
  intensity: { value: 2, label: 'Low' },
});
