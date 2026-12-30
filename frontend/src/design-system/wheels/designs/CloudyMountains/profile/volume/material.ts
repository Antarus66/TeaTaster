import { BackSide, CanvasTexture, Color, ShaderMaterial, SRGBColorSpace } from 'three';
import { tokens } from '@/design-system/tokens';
import { pigments, paintCrests } from '@/design-system/wheels/designs/CloudyMountains/profile/ink';
import { crowns, type Layer } from '@/design-system/wheels/designs/CloudyMountains/profile/model';

const extent = 208;

export function crestTexture(bank: Layer, anisotropy: number, side: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const pen = canvas.getContext('2d');

  if (!pen) throw Error('Missing crest canvas');

  pen.translate(canvas.width / 2, canvas.height / 2);
  const density = canvas.width / (2 * extent);
  pen.scale(density, density);
  pen.lineCap = 'round';
  pen.lineJoin = 'round';
  pen.fillStyle = pigments[2];
  pen.fillRect(-extent, -extent, 2 * extent, 2 * extent);
  paintCrests(pen, crowns(bank.points), 1.65);
  const crest = new CanvasTexture(canvas);
  crest.colorSpace = SRGBColorSpace;
  crest.anisotropy = Math.min(8, anisotropy);
  return crest;
}

// The surface must face up AND be above the equator. Fade the ink out as
// the eye approaches the horizon, even on a horizontal patch at the rim.
export function cloudMaterial(crest: CanvasTexture, compression: number) {
  const [ink, , mist] = pigments;
  return new ShaderMaterial({
    uniforms: {
      crest: { value: crest },
      compression: { value: compression },
      span: { value: extent * 2 },
      ink: { value: new Color(ink) },
      mist: { value: new Color(mist) },
      paper: { value: new Color(tokens.color.panel) },
    },
    vertexShader: /* glsl */ `
      varying vec3 local;
      varying vec3 surface;
      void main() {
        local = position;
        surface = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 local;
      varying vec3 surface;
      uniform sampler2D crest;
      uniform vec3 ink, mist, paper;
      uniform float span, compression;
      void main() {
        vec3 n = normalize(surface);
        vec3 eye = mat3(viewMatrix) * n;
        float facing = clamp(eye.z, 0., 1.);
        float key = dot(eye, normalize(vec3(-.48, .78, .44)));
        float light = smoothstep(-.85, 1., .72 * key + .28 * n.y);
        vec3 body = mix(ink, mist, .08 + .9 * light);
        body = mix(body, paper, smoothstep(.4, 1., light) * .78);
        body = mix(body, paper, .87 * (1. - smoothstep(.12, .41, facing)));
        float elevation = viewMatrix[1].z;
        float top = smoothstep(.52, .87, n.y) * smoothstep(6., 20., local.y / compression);
        float amount = smoothstep(.06, .24, elevation) * top;
        vec2 uv = .5 + vec2(local.x, -local.z) / span;
        vec3 art = texture(crest, uv).rgb * (.46 + .65 * light);
        gl_FragColor = vec4(mix(body, art, .91 * amount), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

// An expanded back face draws a continuous contour, including at a grazing
// angle where a threshold on the surface normal can break into dotted lines.
export function inkOutline() {
  return new ShaderMaterial({
    side: BackSide,
    uniforms: {
      stroke: { value: 1 },
      ink: { value: new Color(pigments[0]) },
    },
    vertexShader: /* glsl */ `
      uniform float stroke;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.);
        p.xy += (normalMatrix * normal).xy * stroke;
        gl_Position = projectionMatrix * p;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 ink;
      void main() {
        gl_FragColor = vec4(ink, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
}
