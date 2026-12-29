import type { OrthographicCamera } from 'three';
import type { Projection } from '@/design-system/profile/projection/projection';

// The frame's screen axes are right and down. Supply the camera with up and back,
// including a defined up direction when the dish is seen directly from above.
export function align(camera: OrthographicCamera, frame: Projection) {
  const { width, height, scale, cx, cy, basis } = frame;
  const { sine, cosine, rise, tilt } = basis;
  camera.left = -cx / scale;
  camera.right = (width - cx) / scale;
  camera.top = cy / scale;
  camera.bottom = (cy - height) / scale;
  camera.position.set(-sine * rise, tilt, cosine * rise).multiplyScalar(1600);
  camera.up.set(sine * tilt, rise, -cosine * tilt);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
