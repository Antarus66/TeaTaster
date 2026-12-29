import { rgb } from 'd3';
import { tokens } from '@/design-system/tokens';
import { matches, type Projection } from '@/design-system/profile/projection/projection';
import { pigments } from '@/design-system/wheels/designs/CloudyMountains/profile/ink';
import {
  layers,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import {
  clouds,
  type Billow,
} from '@/design-system/wheels/designs/CloudyMountains/profile/volume/clouds';
import { brushwork } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/brushwork';
import { projectClouds } from '@/design-system/wheels/designs/CloudyMountains/profile/volume/projection';

function buffer(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw Error('Cloud surface unavailable');

  return {
    ctx,
    width,
    height,
    depth: new Float32Array(width * height),
    image: ctx.createImageData(width, height),
  };
}

type BufferSet = ReturnType<typeof buffer>;

function relief(
  buffers: BufferSet,
  view: Projection,
  solid: Billow[],
  scale: number,
  paint: ReturnType<typeof brushwork>,
) {
  const { ctx, image, depth } = buffers;
  const { width: w, height: h } = ctx.canvas;
  image.data.fill(0);
  projectClouds(view, solid, scale, buffers);
  const size = scale * view.scale;
  const pattern = paint(view, scale);

  const [ink, shade, wash] = pigments.map((c) => rgb(c));
  const paper = rgb(tokens.color.panel);

  const pixels = image.data;
  const far = Math.max(2, Math.round(6 * size));
  const edge = Math.max(1, Math.round(1.05 * scale));
  const clamp = (n: number) => Math.max(0, Math.min(1, n));

  function nearEdge(id: number, dist: number, cutoff: number) {
    return (
      Math.min(depth[id - dist], depth[id + dist], depth[id - dist * w], depth[id + dist * w]) <
      cutoff
    );
  }

  for (let j = 1; j < h - 1; j++) {
    for (let i = 1; i < w - 1; i++) {
      const id = j * w + i;
      const d = depth[id];

      if (d < -1e4) continue;

      const dx = (depth[id + 1] - depth[id - 1]) * 0.5;
      const dy = (depth[id + w] - depth[id - w]) * 0.5;
      const length = Math.hypot(dx, dy, 1);
      const light = (0.39 * dx + 0.72 * dy + 0.57) / length;
      const cutoff = d - Math.max(8, 24 * size);
      const silhouette = nearEdge(id, edge, cutoff);
      const highlight = !silhouette && nearEdge(id, edge * 3, cutoff);
      const occlusion =
        clamp(((depth[id - w * far] ?? d) - d) / (15 * size)) * 0.34 +
        clamp(((depth[id - far] ?? d) - d) / (14 * size)) * 0.13;
      const grain =
        (((i * 1973 + j * 9277 + i * j * 26699) ^ ((i + j * 7) << 9)) & 255) / 255 - 0.5;
      const bloom = 0.03 * Math.sin(j / 11 + Math.sin(i / 15)) + 0.023 * Math.sin((i + 2 * j) / 5);
      const tone = clamp(0.36 + 0.5 * light - occlusion + 0.067 * grain + bloom);
      const dye = 0.28;
      const stroke = 0.93;
      const mark = pattern(i, j, d, pixels[id * 4 + 3]);

      for (let channel = 0; channel < 3; channel++) {
        const key = channel === 0 ? 'r' : channel === 1 ? 'g' : 'b';
        const pigment = pixels[id * 4 + channel];
        const tint = wash[key] * (1 - dye) + pigment * dye;
        const middle = shade[key] * 0.82 + pigment * 0.18;
        const luminosity =
          tone < 0.42
            ? middle + ((tint - middle) * tone) / 0.42
            : tint + ((paper[key] - tint) * (tone - 0.42)) / 0.58;
        const hue = mark.sides[mark.edge + channel];
        const tintAtTop = mark.top?.[mark.crest + channel] ?? hue;
        const painted = (hue + (tintAtTop - hue) * mark.mix) * (0.5 + tone * 0.75);
        const value = silhouette
          ? ink[key] * stroke + luminosity * (1 - stroke)
          : highlight
            ? paper[key] * 0.78 + luminosity * 0.22
            : luminosity * 0.27 + painted * 0.73;
        pixels[id * 4 + channel] = value + grain * 10;
      }

      pixels[id * 4 + 3] = 244;
    }
  }

  ctx.putImageData(image, 0, 0);
}

// A renderer belongs to one scene and one immutable model. Only its projected
// pixels change on orbit. Keep a second, smaller buffer for gestures.
export const createRelief: CreateRelief = (model, labels, selection) => {
  const banks = layers(model, labels, { kind: 'all' });
  // Keep the entire infusion together when tracing one of its aromas.
  // Empty banks still determine the vertical spacing in a dense tasting.
  const active = banks.map((bank) => bank.points.some((point) => matches(selection, point)));
  const main = clouds(banks, (i) => active[i]);
  const rest = clouds(banks, (i) => !active[i]);
  let paint: ReturnType<typeof brushwork> | undefined;
  let full: BufferSet | undefined;
  let quick: BufferSet | undefined;
  let previous = '';
  return (ctx, frame, draft) => {
    if (!main.length) return;

    const { width, height, scale, cx, cy, basis } = frame;
    const limit = draft ? 360 : 1520;
    const density = Math.min(
      draft ? 1 : 2,
      limit / Math.max(width, height),
      Math.sqrt(480 / (main.length + rest.length)) / scale,
    );
    const w = Math.max(1, Math.round(width * density));
    const h = Math.max(1, Math.round(height * density));
    let target = draft ? quick : full;
    const key = [draft, w, h, scale, cx, cy, basis.cosine, basis.sine, basis.tilt, density].join(
      '/',
    );

    if (!target || target.ctx.canvas.width !== w || target.ctx.canvas.height !== h) {
      target = buffer(w, h);

      if (draft) quick = target;
      else full = target;

      previous = '';
    }

    function composite(surface: BufferSet, solid: Billow[], alpha: number) {
      if (!solid.length) return;

      if (rest.length || key !== previous) {
        paint ??= brushwork(banks);
        relief(surface, frame, solid, density, paint);
      }

      ctx.globalAlpha = alpha * frame.lift;
      ctx.drawImage(surface.ctx.canvas, 0, 0, w / density, h / density);
    }
    ctx.save();
    try {
      composite(target, rest, 0.18);
      composite(target, main, 1);
      previous = key;
    } finally {
      ctx.restore();
    }
  };
};
