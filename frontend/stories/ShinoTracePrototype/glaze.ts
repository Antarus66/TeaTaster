import { Vector4, type Texture } from 'three';
import { glaze } from '@/design-system/wheels/designs/Shino/profile/kiln/glaze';
import type { AdjacentPair } from '@/shared/models/profile';

export type Finish = 'seam' | 'beads' | 'run';

// Distance in clay units from the pigment core. All three profiles feed the
// existing freckle shader, including its iron halo, pitted center and sheen.
const profiles: Record<Finish, string> = {
  seam: 'float inkDistance = abs(across - sin(y * .14) * .55) * 2.8;',
  beads: `
    float steps = max(2., round(span / 9.));
    float bead = (fract(t * steps + .5) - .5) * span / steps;
    float inkDistance = length(vec2(across * 1.65, bead * 1.36));
  `,
  run: `
    float pool = pow(1. - t, 3.);
    float drift = 2.8 * sin(t * 3.14159);
    float inkDistance = abs(across - drift) / (.22 + .96 * pool);
  `,
};

export function traceGlaze(texture: Texture, finish: Finish, capacity: number) {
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
        float span = run.w - run.z;
        float t = (y - run.z) / span;
        ${profiles[finish]}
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
