import { useTranslation } from 'react-i18next';

import { Button } from '@/design-system';

import styles from '@/features/tasting/components/DraftNotice/DraftNotice.module.css';

type Props = { message: string; retry: () => void; reload: () => void };

export function DraftNotice({ message, retry, reload }: Props) {
  const { t } = useTranslation();

  return (
    <div role="alert" className={`notice ${styles.notice}`}>
      {message}
      <Button onClick={retry}>{t('ui.retry')}</Button>
      <Button onClick={reload}>{t('ui.reload')}</Button>
    </div>
  );
}
