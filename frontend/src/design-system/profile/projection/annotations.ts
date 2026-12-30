import type { Plane } from '@/shared/models/profile';
import type { Selection } from '@/shared/types/profile';

import { tokens } from '@/design-system/tokens';
import {
  clamp,
  matches,
  type Mark,
  type Projection,
  type XY,
} from '@/design-system/profile/projection/projection';

const { green, paper, ink, muted } = tokens.color;

// Merge overlapping runs and center each one on the mean of its anchors.
// Subtracting the minimum gap first makes the fitted coordinates monotonic.
function stack(anchors: number[], gap: number, height: number) {
  const blocks: { center: number; count: number }[] = [];
  anchors.forEach((y, i) => {
    blocks.push({ center: y - i * gap, count: 1 });

    while (blocks.length > 1) {
      const current = blocks[blocks.length - 1];
      const previous = blocks[blocks.length - 2];

      if (previous.center <= current.center) break;

      const total = previous.count + current.count;
      previous.center += ((current.center - previous.center) * current.count) / total;
      previous.count = total;
      blocks.pop();
    }
  });
  const min = gap / 2 + 3;
  const max = height - min - (anchors.length - 1) * gap;

  return blocks
    .flatMap(({ count, center }) => Array<number>(count).fill(clamp(center, min, max)))
    .map((y, i) => y + i * gap);
}

// Only the first on-screen occurrence of a selected aroma needs a label.
function labelLayout({ span: width, height, cx }: Projection, marks: Mark[], selection: Selection) {
  const visible = new Map<string, Mark>();

  for (const mark of marks) {
    if (
      matches(selection, mark.point) &&
      !visible.has(mark.point.id) &&
      mark.x > 0 &&
      mark.y > 0 &&
      mark.x < width &&
      mark.y < height
    ) {
      visible.set(mark.point.id, mark);
    }
  }

  const byX = [...visible.values()].sort((a, b) => a.x - b.x);
  const mid = Math.floor(byX.length / 2);
  const split = clamp(byX.filter((m) => m.x < cx).length, Math.max(0, mid - 1), mid + 2);
  const capacity = Math.max(1, Math.floor((height - 6) / 15));
  const columns = [byX.slice(0, split), byX.slice(split)].map((col) =>
    col.sort((a, b) => a.y - b.y || a.x - b.x).slice(0, capacity),
  );
  const small = width < 560;
  const gap = Math.min(
    small ? 30 : 39,
    (height - 6) / Math.max(1, ...columns.map((col) => col.length)),
  );
  const font = Math.min(
    gap * 0.77,
    small ? clamp(width * 0.033, 11.5, 14) : clamp(width * 0.019, 14, 18),
  );
  const inset = small ? 8 : width * 0.029;
  const maxWidth = width * (small ? 0.204 : 0.191);

  return { columns, small, gap, font, inset, maxWidth };
}

export function leaders(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  marks: Mark[],
  selection: Selection,
  hover?: string,
) {
  const { span: width, height, lift } = frame;

  if (lift <= 0.65) return;

  const { columns, small, gap, font, inset, maxWidth } = labelLayout(frame, marks, selection);
  const opacity = clamp((lift - 0.65) / 0.35);
  ctx.save();
  ctx.setLineDash([]);
  ctx.font = tokens.weight.heading + ' ' + font + 'px ' + tokens.font.wheel;
  ctx.textBaseline = 'middle';
  columns.forEach((column, side) => {
    const dir = side ? 1 : -1;
    const tx = side ? width - inset : inset;
    ctx.textAlign = side ? 'right' : 'left';
    const centers = stack(
      column.map((m) => m.y),
      gap,
      height,
    );
    column.forEach((mark, i) => {
      const ty = centers[i];
      const active = mark.point.id === hover;
      const length = Math.min(maxWidth, ctx.measureText(mark.name).width);
      const end = tx - dir * (length + (small ? 7 : 11));
      const start = mark.x + dir * (small ? 3.5 : 6.5);
      const reach = Math.max(0, dir * (end - start));
      ctx.beginPath();
      ctx.moveTo(start, mark.y);
      ctx.lineTo(end - dir * Math.min(width * 0.082, reach * 0.32), ty);
      ctx.lineTo(end, ty);
      ctx.globalAlpha = opacity * 0.61;
      ctx.strokeStyle = paper;
      ctx.lineWidth = active ? 3.2 : 2.1;
      ctx.stroke();
      ctx.globalAlpha = opacity * (active ? 1 : hover ? 0.34 : 0.67);
      ctx.strokeStyle = green;
      ctx.lineWidth = active ? 1.55 : small ? 0.72 : 0.85;
      ctx.stroke();
      ctx.globalAlpha = opacity;
      ctx.beginPath();
      ctx.arc(end, ty, small ? 2.45 : 3.85, 0, Math.PI * 2);
      ctx.fillStyle = mark.color;
      ctx.fill();
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = active ? green : muted;
      ctx.stroke();
      ctx.lineWidth = small ? 3 : 4.5;
      ctx.strokeStyle = paper;
      ctx.fillStyle = active ? green : ink;
      ctx.strokeText(mark.name, tx, ty, maxWidth);
      ctx.fillText(mark.name, tx, ty, maxWidth);
      const half = Math.min(gap - 1, font + 13) / 2;
      mark.label = {
        left: Math.min(tx, end) - 5,
        right: Math.max(tx, end) + 5,
        top: ty - half,
        bottom: ty + half,
      };
    });
  });
  ctx.restore();
}

export type Level = XY & { number: number; size: number; anchor: XY };

// Pack actual infusion numbers from top to bottom. On very short screens
// wrap into columns before a target would shrink below 24 CSS pixels.
export function levels(frame: Projection, planes: readonly Plane[], names: boolean, topSpace = 0) {
  const { width, height, size, project } = frame;
  const availableHeight = Math.max(size + 6, height - topSpace);
  const columns = Math.max(
    frame.columns,
    Math.ceil((planes.length * size) / (availableHeight - 6)),
  );

  const anchors = [...planes].reverse().map((plane) => ({
    number: plane.number!,
    anchor: {
      x: plane.outline.reduce((x, v) => Math.max(x, project(v).x), frame.cx),
      y: project({ x: 0, y: plane.height, z: 0 }).y,
    },
  }));
  const edge = width - size / 2 - 3;
  const rail =
    names || columns > 1
      ? edge
      : Math.min(edge, Math.max(width * 0.81, ...anchors.map((a) => a.anchor.x + 58)));
  const slots: Level[] = [];

  for (let col = 0; col < columns; col++) {
    const column = anchors.filter((_, i) => i % columns === col);
    const centers = stack(
      column.map((a) => a.anchor.y - topSpace),
      size,
      availableHeight,
    );
    column.forEach((a, i) =>
      slots.push({ ...a, size, x: rail - col * size, y: centers[i] + topSpace }),
    );
  }

  return slots.reverse();
}
