import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Still } from '@/design-system/organisms/ProfilePreview/Still';
import { AppearanceContext, useEditionAppearance } from '@/design-system/profile/styles/appearance';
import { wheelName } from '@/design-system/profile/styles/catalog';
import { layout } from '@/shared/models/wheel';
import type { ProfileData } from '@/shared/types/profile';
import type { WheelEdition } from '@/shared/types/wheel';

import s from '@/design-system/organisms/ProfilePreview/ProfilePreview.module.css';

export { wheelName };

type PreviewProps = { title: string; data: ProfileData; edition?: WheelEdition; revision: number };

function previewState({ tree, groups }: ProfileData) {
  if (!tree) return 'unavailable';

  const picked = new Set(groups.flatMap((group) => group.picks));
  return layout(tree).outer.some((leaf) => picked.has(leaf.id)) ? 'drawable' : 'empty';
}

function useVisible() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    if (typeof IntersectionObserver === 'undefined') {
      let disposed = false;
      queueMicrotask(() => {
        if (!disposed) setVisible(true);
      });
      return () => {
        disposed = true;
      };
    }

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '96px',
    });
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

export const ProfilePreview = memo(function ProfilePreview({
  title,
  data,
  edition,
  revision,
}: PreviewProps) {
  const { t } = useTranslation();
  const appearance = useEditionAppearance(edition, 'review', revision);
  const { ref, visible } = useVisible();
  const [failure, setFailure] = useState<ProfileData>();
  const fail = useCallback(() => setFailure(data), [data]);
  const state = useMemo(() => previewState(data), [data]);
  const unavailable = state === 'unavailable' || appearance.failed || failure === data;
  const label = [
    t('profile.plan'),
    title,
    wheelName(edition, t),
    state === 'empty' ? t('profile.empty') : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div ref={ref} className={s.print} data-wheel={edition?.key} data-revision={revision}>
      {unavailable ? (
        <div className={s.failure}>{t('ui.wheelMissing')}</div>
      ) : (
        <div role="img" aria-label={label}>
          <AppearanceContext.Provider value={appearance}>
            {visible && <Still data={data} failed={fail} />}
          </AppearanceContext.Provider>
        </div>
      )}
    </div>
  );
});
