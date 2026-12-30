import { Vector4, type Texture } from 'three';
import { glaze } from '@/design-system/wheels/designs/Shino/profile/kiln/glaze';
import type { AdjacentPair } from '@/shared/models/profile';

// Feed the seam distance in clay units through the existing iron-freckle material.
export function traceGlaze(texture: Texture, capacity: number) {
  const material = glaze(texture);
  const runs = Array.from({ length: Math.max(1, capacity) }, () => new Vector4());
  material.uniforms.runs = { value: runs };
  material.uniforms.runCount = { value: 0 };
  material.fragmentShader = material.fragmentShader
    .replace(
      'uniform sampler2D kiln',
      `uniform vec4 runs[${runs.length}];
      uniform int runCount;
      uniform sampler2D kiln`,
    )
    .replace(
      'float dent = 0.;',
      `
      float dent = 0.;
      vec4 stain = taste;
      for(int i = 0; i < runCount; i++){
        vec4 run = runs[i];
        float y = clay.y;
        if(section.x < 0. || y < run.z || y > run.w || dot(clay.xz, run.xy) <= 0.) continue;
        float across = dot(clay.xz, vec2(-run.y, run.x));
        float inkDistance = abs(across - sin(y * .14) * .55) * 2.8;
        if(inkDistance < stain.w) stain = vec4(inkDistance, 0., 0., inkDistance);
      }`,
    )
    .replace('taste.w<17.', 'stain.w<17.')
    .replace('clay - taste.xyz', 'clay - stain.xyz')
    .replace('vec3 d = taste.xyz;', 'vec3 d = stain.xyz;');
  function select(pairs: readonly AdjacentPair[]) {
    pairs.forEach(({ from, to }, i) => {
      runs[i].set(Math.sin(from.angle), -Math.cos(from.angle), from.y, to.y);
    });
    material.uniforms.runCount.value = pairs.length;
  }
  return { material, select };
}
