import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Tooltip } from '@/design-system/overlays';

import styles from '@/design-system/molecules/forms/ProviderActions/ProviderActions.module.css';

const providers = [
  { id: 'google', name: 'Google' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'github', name: 'GitHub' },
] as const;

export type SignInProvider = (typeof providers)[number]['id'];

export function ProviderActions({
  enabled,
  label,
  onSelect,
}: {
  enabled?: readonly SignInProvider[];
  label: (name: string) => string;
  onSelect: (provider: SignInProvider) => void;
}) {
  const visible = providers.filter(({ id }) => !enabled || enabled.includes(id));

  if (!visible.length) return null;

  const buttons = visible.map(({ id, name }) => {
    const action = label(name);

    const chooseProvider = () => onSelect(id);

    return (
      <Tooltip key={id} title={action}>
        <IconButton className={styles.provider} aria-label={action} onClick={chooseProvider}>
          <span aria-hidden="true" className={styles[id]} />
        </IconButton>
      </Tooltip>
    );
  });

  return <div className={styles.row}>{buttons}</div>;
}
