import { tokens } from '@/design-system/tokens';
import {
  clamp,
  matches,
  type Mark,
  type Projection,
} from '@/design-system/profile/projection/projection';
import type { Selection } from '@/shared/types/profile';

// Lead from the most intense visible occurrence. Leave the tilted rim clear for its printed names.
function anchors(frame: Projection, marks: Mark[], selection: Selection) {
  const strongest = new Map<string, Mark>();

  for (const mark of marks) {
    if (
      !matches(selection, mark.point) ||
      mark.x <= 0 ||
      mark.x >= frame.span ||
      mark.y <= 0 ||
      mark.y >= frame.height
    ) {
      continue;
    }

    const previous = strongest.get(mark.point.id);

    if (!previous || mark.point.radius > previous.point.radius) strongest.set(mark.point.id, mark);
  }

  return [...strongest.values()].sort((a, b) => a.y - b.y);
}

function column(frame: Projection, points: Mark[], side: number) {
  const { height, cx, cy, scale, basis } = frame;
  const narrow = frame.width < 600;
  const column = points.filter((m) => (m.x < cx ? -1 : 1) === side);
  const x = cx + side * Math.max(50, Math.min(cx - (narrow ? 68 : 111), scale * 262));
  const bottom = clamp(
    cy - 303 * basis.tilt * scale,
    Math.min(height - 12, Math.max(52, column.length * 16)),
    height - 12,
  );
  const gap = Math.min(narrow ? 18 : 30, bottom / Math.max(1, column.length));
  const rows = column.slice(0, Math.floor(bottom / 15));
  let last = 0;
  return rows.map((mark, i) => {
    const y = Math.min(
      bottom - Math.max(15, gap) * (rows.length - 1 - i),
      Math.max(last + gap, mark.y - 6),
    );
    last = y;
    return { mark, x, y, side };
  });
}

export function glazedLeaders(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  marks: Mark[],
  selection: Selection,
  hover?: string,
) {
  if (frame.lift <= 0.65) return;

  const points = anchors(frame, marks, selection);
  const small = frame.width < 600;
  const opacity = clamp((frame.lift - 0.65) / 0.35);
  ctx.save();
  ctx.font =
    tokens.weight.strong +
    ' ' +
    (small ? tokens.type.caption : tokens.type.body) +
    ' ' +
    tokens.font.wheel;
  ctx.textBaseline = 'middle';

  for (const { mark, x, y, side } of [-1, 1].flatMap((side) => column(frame, points, side))) {
    const active = mark.point.id === hover;
    const tx = x + side * (small ? 5 : 9);
    const maxWidth = Math.max(1, (side < 0 ? tx : frame.span - tx) - 2);
    const length = Math.min(maxWidth, ctx.measureText(mark.name).width);
    ctx.globalAlpha = opacity * (active ? 1 : hover ? 0.34 : 0.53);
    ctx.beginPath();
    ctx.moveTo(mark.x, mark.y);
    ctx.quadraticCurveTo(x - side * 35, y, x, y);
    ctx.lineWidth = active ? 1.55 : 0.85;
    ctx.strokeStyle = tokens.color.green;
    ctx.stroke();
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = mark.color;
    ctx.fill();
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.textAlign = side > 0 ? 'left' : 'right';
    ctx.strokeStyle = tokens.color.paper;
    ctx.lineWidth = 4;
    ctx.strokeText(mark.name, tx, y, maxWidth);
    ctx.fillStyle = active ? tokens.color.green : tokens.color.ink;
    ctx.fillText(mark.name, tx, y, maxWidth);
    const edge = tx + side * length;
    mark.label = {
      left: Math.min(edge, x) - 4,
      right: Math.max(edge, x) + 4,
      top: y - 8,
      bottom: y + 8,
    };
  }

  ctx.restore();
}
