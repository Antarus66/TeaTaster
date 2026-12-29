import { memo, type CSSProperties } from 'react';
import { useAppearance } from '@/design-system/profile/styles/appearance';
import type { SceneProps, ProfileGroup } from '@/shared/types/profile';
import type { Projection } from '@/design-system/profile/projection/projection';
import AromaCircle from '@/design-system/organisms/AromaCircle/AromaCircle';
import s from '@/design-system/organisms/ProfileScene/ProfileScene.module.css';

const Disk = memo(AromaCircle);
type DiskStyle = CSSProperties & {
  '--unfold': number;
  '--lift': number;
  '--inner-opacity': number;
};

function diskStyle(frame: Projection): DiskStyle {
  return {
    transform: 'matrix(' + frame.matrix.join(',') + ')',
    '--unfold': frame.unfold,
    '--lift': frame.lift,
    '--inner-opacity': Math.max(0, 1 - frame.unfold * 2),
  };
}

export function ProfileDisk({
  frame,
  data,
  names,
  selected,
  infusion,
}: {
  frame: Projection;
  data: SceneProps['data'];
  names: boolean;
  selected: string[];
  infusion?: ProfileGroup;
}) {
  const { face } = useAppearance();

  if (!data.tree) return null;

  return (
    <div className={s.disk} data-names={names} aria-hidden="true" inert style={diskStyle(frame)}>
      <Disk
        width={1060}
        aromaTree={data.tree}
        selected={selected}
        face={face}
        fanOpening={frame.fanOpening}
        projection
        infusion={infusion}
      />
    </div>
  );
}
