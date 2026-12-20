import type {
  ButtonProps,
  IconButtonProps,
  RatingProps,
  FlavorChipProps,
} from '../design-system/contracts';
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
