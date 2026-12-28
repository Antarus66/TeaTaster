import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import { AppearanceContext } from '@/design-system/profile/styles/appearance';
import { useSquare } from '@/shared/hooks';
import { profileTree } from '@stories/profile/profileFixtures';
import { Art } from '@stories/WheelPickerPrototype/Art';
import { play, presentation, type PreviewKey } from '@stories/WheelPickerPrototype/Gallery/journey';
import scene from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';
import s from '@stories/WheelPickerPrototype/Gallery/Gallery.module.css';

const motion =
  '(min-width: 741px) and (any-hover: hover) and (prefers-reduced-motion: no-preference)';

export function WheelPreview({ wheel }: { wheel: PreviewKey }) {
  const { ref, size } = useSquare();
  const disk = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hovering, setHovering] = useState(false);

  function enter(event: PointerEvent) {
    if (event.pointerType === 'touch' || event.buttons || !matchMedia(motion).matches) return;

    setHovering(true);
  }
  const stop = () => setHovering(false);

  useLayoutEffect(() => {
    if (!hovering || !size || !disk.current || !canvas.current) return;

    const preference = matchMedia(motion);
    const cancel = play(wheel, disk.current, canvas.current, size);
    window.addEventListener('blur', stop);
    preference.addEventListener('change', stop);
    return () => {
      cancel?.();
      preference.removeEventListener('change', stop);
      window.removeEventListener('blur', stop);
    };
  }, [hovering, size, wheel]);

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
          className={scene.disk + ' ' + s.disk}
          style={{ transform: 'scale(' + size / 1060 + ')' }}
          inert
        >
          {wheel === 'minimal' ? (
            <Art choice="minimal" small />
          ) : (
            <AppearanceContext.Provider value={{ style: presentation(wheel) }}>
              <AromaCircle width={1060} aromaTree={profileTree} projection={hovering} />
            </AppearanceContext.Provider>
          )}
        </span>
      )}
      {hovering && <canvas ref={canvas} width={size * 3} height={size * 3} />}
    </span>
  );
}
