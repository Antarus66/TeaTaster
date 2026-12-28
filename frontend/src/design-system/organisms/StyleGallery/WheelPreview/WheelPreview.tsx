import { useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { usePaintedPetals } from '@/design-system/profile/styles/shino/painted';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';
import {
  flowingTree,
  shinoTree,
  minimalTree,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import {
  play,
  presentation,
  type PreviewKey,
} from '@/design-system/organisms/StyleGallery/WheelPreview/journey';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@/design-system/organisms/StyleGallery/WheelPreview/WheelPreview.module.css';

const motion =
  '(min-width: 741px) and (any-hover: hover) and (prefers-reduced-motion: no-preference)';

type DiskProps = {
  wheel: PreviewKey;
  size: number;
  moving?: boolean;
  flowing?: boolean;
  fanOpening?: number;
};

function Disk({ wheel, size, moving, flowing, fanOpening }: DiskProps) {
  const tree =
    wheel === 'shino'
      ? shinoTree
      : flowing || wheel === 'citrus'
        ? flowingTree
        : wheel === 'minimal'
          ? minimalTree
          : profileTree;
  return (
    <AppearanceContext.Provider value={{ style: presentation(wheel) }}>
      <AromaCircle
        width={size}
        aromaTree={tree}
        flowing={flowing}
        projection={moving}
        fanOpening={fanOpening}
        miniature={wheel === 'minimal' || wheel === 'shino' || wheel === 'citrus'}
      />
    </AppearanceContext.Provider>
  );
}

type Props = { wheel: PreviewKey; open: boolean; phone?: boolean; flowing?: boolean };

export function WheelPreview({ wheel, open, phone, flowing }: Props) {
  const { ref, size } = useSquare();
  const disk = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hovering, setHovering] = useState(false);
  const [fanOpening, setFanOpening] = useState(0);

  const petals = usePaintedPetals(wheel === 'shino' && open && hovering);
  const currentSurface = useEffectEvent(() => petals.surface);

  function enter(event: PointerEvent) {
    if (
      !open ||
      event.pointerType === 'touch' ||
      event.buttons ||
      !window.matchMedia?.(motion).matches
    ) {
      return;
    }

    setFanOpening(0);
    setHovering(true);
  }
  const stop = () => setHovering(false);

  useLayoutEffect(() => {
    if (!open || !hovering || !size || !disk.current || !canvas.current) return;

    const preference = matchMedia(motion);
    const cancel = play(
      wheel,
      disk.current,
      canvas.current,
      size,
      stop,
      setFanOpening,
      currentSurface,
      flowing,
    );
    window.addEventListener('blur', stop);
    preference.addEventListener('change', stop);
    return () => {
      cancel();
      preference.removeEventListener('change', stop);
      window.removeEventListener('blur', stop);
    };
  }, [open, hovering, size, wheel, flowing]);

  if (phone) {
    return (
      <span ref={ref} className={s.thumbnail}>
        {size > 0 && <Disk wheel={wheel} size={size} flowing={flowing} />}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      className={s.stage}
      data-preview={wheel}
      aria-hidden="true"
      onPointerEnter={enter}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onPointerDown={stop}
    >
      {size > 0 && (
        <span
          ref={disk}
          data-names="true"
          className={scene.disk + ' ' + s.disk}
          style={{ transform: 'scale(' + size / 1060 + ')' }}
          inert
        >
          <Disk
            wheel={wheel}
            size={1060}
            moving={open && hovering}
            flowing={flowing}
            fanOpening={open && hovering && wheel === 'folds' ? fanOpening : undefined}
          />
        </span>
      )}
      {open && hovering && (
        <canvas
          data-surface={petals.ready ? 'painted-petals' : undefined}
          ref={canvas}
          width={size * 3}
          height={size * 3}
        />
      )}
    </span>
  );
}
