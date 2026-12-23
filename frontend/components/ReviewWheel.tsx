import { useTranslation } from 'react-i18next';
import type { AromaTree } from '../models/aroma/AromaTree';
import AromaCircle from './degustation/aroma-circle/AromaCircle';
import { Alert, Button } from '../design-system';
import { useSquare } from './useSquare';
import styles from './Review.module.css';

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
  const { ref, size } = useSquare();
  return (
    <div ref={ref} className={styles.circle}>
      {!tree ? (
        <Alert>
          {t('ui.wheelMissing')}{' '}
          <Button onClick={() => location.reload()}>{t('ui.retry')}</Button>
        </Alert>
      ) : (
        active && size > 0 && <AromaCircle width={size} aromaTree={tree} selected={selected} />
      )}
    </div>
  );
}
