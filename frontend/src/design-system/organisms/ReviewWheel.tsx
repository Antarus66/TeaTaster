import { useTranslation } from 'react-i18next';

import type { AromaTree } from '@/shared/models/wheel';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';

import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { Alert, Button } from '@/design-system';

import styles from '@/design-system/styles/review.module.css';

export default function ReviewWheel({
  tree,
  selected,
  active = true,
}: {
  tree: AromaTree | null;
  selected: string[];
  active?: boolean;
}) {
  const { t } = useTranslation();
  const { flowing } = useAppearance();
  const { ref, size } = useSquare();

  const reloadPage = () => location.reload();

  return (
    <div ref={ref} className={styles.circle}>
      {!tree ? (
        <Alert>
          {t('ui.wheelMissing')} <Button onClick={reloadPage}>{t('ui.retry')}</Button>
        </Alert>
      ) : (
        active &&
        size > 0 && (
          <AromaCircle flowing={flowing} width={size} aromaTree={tree} selected={selected} />
        )
      )}
    </div>
  );
}
