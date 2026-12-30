import { useKiln } from '@/design-system/wheels/designs/Shino/profile/useKiln';
import { ShinoSections } from '@/design-system/wheels/designs/Shino/profile/sections';
import { useTranslation } from 'react-i18next';
import {
  useCallback,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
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
  shino,
  view,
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
        miniature={wheel === 'minimal' || wheel === 'shino' || wheel === 'brush' || !!face}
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
  const { i18n } = useTranslation();
  const stop = useCallback(() => setHovering(false), []);
  const { kiln, sections } = useKiln(
    wheel === 'shino' && open && hovering ? shino : undefined,
    stop,
  );
  const currentSurface = useEffectEvent((lift: number) =>
    wheel === 'shino' && lift
      ? kiln?.artwork(view, i18n.language, sections.current)
      : petals.surface,
  );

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
  }, [open, hovering, size, wheel, face, teaWheel, stop]);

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
          <ShinoSections.Provider value={sections}>
            <Disk
              teaWheel={teaWheel}
              wheel={wheel}
              size={1060}
              moving={open && hovering}
              face={face}
              fanOpening={open && hovering && wheel === 'folds' ? fanOpening : undefined}
            />
          </ShinoSections.Provider>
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
