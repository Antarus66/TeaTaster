import { wheelDesigns, type DesignId } from '@/design-system/wheels';
import { citrusPigment } from '@/design-system/wheels/designs/Citrus/profile';
import { shinoAngles, type FamilyDrawing } from '@/shared/models/wheel';
import { profileGeometry, type Geometry } from '@/shared/models/profile';
import type { ProfileData } from '@/shared/types/profile';
import {
  initialCamera,
  citrusCamera,
  glazedCamera,
} from '@/design-system/profile/projection/projection';

const cameras = {
  mist: { azimuth: -0.81, tilt: 0.235, zoom: 1 },
  citrus: citrusCamera,
  glazed: glazedCamera,
  standard: initialCamera,
};

export function sceneCamera(style: DesignId, face?: FamilyDrawing) {
  const camera = wheelDesigns[style].camera;
  return camera === 'glazed' && face !== 'flowing' ? initialCamera : cameras[camera];
}

export function sceneGeometry({
  data,
  style,
  face,
  placement = 'raised',
}: {
  data: ProfileData;
  style: DesignId;
  face?: FamilyDrawing;
  placement?: 'wheel' | 'raised';
}) {
  const pinned =
    wheelDesigns[style].geometry === 'shino' && data.tree ? shinoAngles(data.tree) : undefined;
  return profileGeometry(data, face, placement, pinned);
}

export function sceneLabels(model: Geometry, language: string, style: DesignId) {
  const citrus = wheelDesigns[style].pigment === 'citrus';
  return new Map(
    model.outer.map((leaf) => [
      leaf.id,
      {
        name: leaf.label(language),
        color: citrus ? citrusPigment(leaf) : leaf.getColor(),
      },
    ]),
  );
}
