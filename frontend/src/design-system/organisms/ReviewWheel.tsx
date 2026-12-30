import { useTranslation } from 'react-i18next';

import type { ProfileGroup } from '@/shared/types/profile';
import type { AromaTree } from '@/shared/models/wheel';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';

import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { Alert, Button } from '@/design-system';

import styles from '@/design-system/styles/review.module.css';

type Props = {
  tree: AromaTree | null;
  selected: string[];
  active?: boolean;
  infusion?: ProfileGroup;
};

function StandaloneWheel(props: Props) {
  const bounds = useSquare();
  return <MeasuredWheel {...props} bounds={bounds} />;
}

export default function ReviewWheel({
  bounds,
  ...props
}: Props & { bounds?: ReturnType<typeof useSquare> }) {
  return bounds ? <MeasuredWheel {...props} bounds={bounds} /> : <StandaloneWheel {...props} />;
}

function MeasuredWheel({
  tree,
  selected,
  active = true,
  infusion,
  bounds,
}: Props & { bounds: ReturnType<typeof useSquare> }) {
  const { t } = useTranslation();
  const { face, style } = useAppearance();
  const { ref, size } = bounds;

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
          <AromaCircle
            face={face}
            width={size}
            aromaTree={tree}
            selected={selected}
            infusion={style === 'brush' ? infusion : undefined}
          />
        )
      )}
    </div>
  );
}
