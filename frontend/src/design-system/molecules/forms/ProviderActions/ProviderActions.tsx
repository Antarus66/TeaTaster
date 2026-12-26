import Google from '@mui/icons-material/Google';
import Facebook from '@mui/icons-material/Facebook';
import GitHub from '@mui/icons-material/GitHub';

import { IconButton } from '@/design-system/elements/actions/IconButton';
import { Tooltip } from '@/design-system/overlays';

import styles from '@/design-system/molecules/forms/ProviderActions/ProviderActions.module.css';

const providers = [
  { id: 'google', name: 'Google', Mark: Google },
  { id: 'facebook', name: 'Facebook', Mark: Facebook },
  { id: 'github', name: 'GitHub', Mark: GitHub },
] as const;

export type SignInProvider = (typeof providers)[number]['id'];

export function ProviderActions({
  label,
  onSelect,
}: {
  label: (name: string) => string;
  onSelect: (provider: SignInProvider) => void;
}) {
  const buttons = providers.map(({ id, name, Mark }) => {
    const action = label(name);

    const chooseProvider = () => onSelect(id);

    return (
      <Tooltip key={id} title={action}>
        <IconButton className={styles.provider} aria-label={action} onClick={chooseProvider}>
          <Mark aria-hidden="true" focusable="false" />
        </IconButton>
      </Tooltip>
    );
  });

  return <div className={styles.row}>{buttons}</div>;
}
