import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { IntensitySlider, type Intensity, type IntensityHandle } from '@/design-system';
import { strengthLabels } from '@/design-system/labels/intensity';
import type { Aroma } from '@/shared/models/wheel';

import styles from '@stories/AromaIntensityPrototype/pickStrength.module.css';

type Picks = Record<string, Intensity | undefined>;
type Props = {
  active: { aroma: Aroma; opener: SVGElement };
  picks: Picks;
  close: (restoreFocus: boolean) => void;
  update: React.Dispatch<React.SetStateAction<Picks>>;
};

export function StrengthPopup({ active, picks, close, update }: Props) {
  const { t, i18n } = useTranslation();
  const popup = useRef<HTMLDivElement>(null);
  const slider = useRef<IntensityHandle>(null);
  const { aroma, opener } = active;

  useLayoutEffect(() => {
    const panel = popup.current;

    if (!panel) return;

    const target = opener.getBoundingClientRect();
    const { width, height } = panel.getBoundingClientRect();
    const x = target.left + target.width / 2 - width / 2;
    const y = target.top >= height + 22 ? target.top - height - 14 : target.bottom + 14;
    panel.style.left = Math.max(8, Math.min(x, window.innerWidth - width - 8)) + 'px';
    panel.style.top = Math.max(8, Math.min(y, window.innerHeight - height - 8)) + 'px';
    slider.current?.focus();

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !panel?.contains(event.target)) close(false);
    }

    function dismissOnResize() {
      close(false);
    }

    document.addEventListener('pointerdown', dismissOutside);
    window.addEventListener('resize', dismissOnResize);

    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      window.removeEventListener('resize', dismissOnResize);
    };
  }, [opener, close]);

  function commit(value?: Intensity) {
    update((current) => ({ ...current, [aroma.id]: value }));
    close(true);
  }

  const cancel = () => close(true);

  return (
    <div className={styles.popup} ref={popup} data-intensity-popup="">
      <IntensitySlider
        ref={slider}
        label={t('ui.intensityFor', { aroma: aroma.label(i18n.language) })}
        labels={strengthLabels(t)}
        value={picks[aroma.id]}
        onChange={commit}
        onCancel={cancel}
      />
    </div>
  );
}
