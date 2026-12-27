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
  label,
  onSelect,
}: {
  label: (name: string) => string;
  onSelect: (provider: SignInProvider) => void;
}) {
  const buttons = providers.map(({ id, name }) => {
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
