import { useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { usePaintedPetals } from '@/design-system/wheels/designs/Shino/profile/painted';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import type { FamilyDrawing } from '@/shared/models/wheel';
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
  face?: FamilyDrawing;
  fanOpening?: number;
  teaWheel?: boolean;
};

function Disk({ wheel, size, moving, face, fanOpening, teaWheel }: DiskProps) {
  // Keep the full Cloudy Mountains wheel in place from the still through the hover animation.
  const projection = face === 'cloudy-mountains' || moving;
  const tree =
    wheel === 'shino'
      ? shinoTree
      : face || teaWheel
        ? flowingTree
        : wheel === 'minimal'
          ? minimalTree
          : profileTree;
  return (
    <AppearanceContext.Provider value={{ style: presentation(wheel) }}>
      <AromaCircle
        width={size}
        aromaTree={tree}
        face={face}
        projection={projection}
        fanOpening={fanOpening}
        miniature={wheel === 'minimal' || wheel === 'shino' || !!face}
      />
    </AppearanceContext.Provider>
  );
}

type Props = {
  wheel: PreviewKey;
  open: boolean;
  phone?: boolean;
  teaWheel?: boolean;
  face?: FamilyDrawing;
};

export function WheelPreview({ wheel, open, phone, teaWheel, face: suppliedFace }: Props) {
  const face = wheel === 'cloudy-mountains' || wheel === 'citrus' ? wheel : suppliedFace;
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
      face,
      teaWheel,
    );
    window.addEventListener('blur', stop);
    preference.addEventListener('change', stop);
    return () => {
      cancel();
      preference.removeEventListener('change', stop);
      window.removeEventListener('blur', stop);
    };
  }, [open, hovering, size, wheel, face, teaWheel]);

  if (phone) {
    return (
      <span ref={ref} className={s.thumbnail}>
        {size > 0 && <Disk teaWheel={teaWheel} wheel={wheel} size={size} face={face} />}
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
            teaWheel={teaWheel}
            wheel={wheel}
            size={1060}
            moving={open && hovering}
            face={face}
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
