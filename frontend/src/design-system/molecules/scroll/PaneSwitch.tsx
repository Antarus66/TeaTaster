import { useTranslation } from 'react-i18next';

import { ScrollSummary } from '@/design-system/molecules/scroll/ScrollSummary';

import styles from '@/design-system/styles/phone.module.css';
import workspaceStyles from '@/design-system/styles/layout/workspace.module.css';

type Props = {
  pending?: boolean;
  active: boolean;
  phone: boolean;
  teaName: string;
  onSwitch: () => void;
};

export function PaneSwitch({ pending, active, phone, teaName, onSwitch }: Props) {
  const { t } = useTranslation();

  return (
    <ScrollSummary
      className={`switch btn ${workspaceStyles.switch} ${styles.summary}`}
      disabled={pending}
      aria-expanded={active}
      onClick={onSwitch}
    >
      {phone ? (
        <>
          <span>
            <b>{t(active ? 'ui.selections' : 'ui.shortDetails')}</b>
            {' ·'} {teaName}
          </span>
          <span aria-hidden>{active ? '⌃' : '⌄'}</span>
        </>
      ) : (
        t(active ? 'ui.selections' : 'ui.details')
      )}
    </ScrollSummary>
  );
}
