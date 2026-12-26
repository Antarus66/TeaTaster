import type { ProfilePoint, ProfileState } from '@/shared/types/profile';
import { type Mark, clamp, matches } from '@/design-system/profile/projection/projection';
import { leaders, type Level } from '@/design-system/profile/projection/annotations';
import { tokens } from '@/design-system/tokens';
import type { Plate } from '@stories/AromaAtlasPrototype/atlas';
import { type Brush, ink, paper, cream } from '@stories/AromaAtlasPrototype/views/evolution/brush';
import { lotus } from '@stories/AromaAtlasPrototype/views/evolution/designs/lotus';
import { inkCurrents } from '@stories/AromaAtlasPrototype/views/evolution/designs/ink';
import { fan } from '@stories/AromaAtlasPrototype/views/evolution/designs/fan';
import { ceramic } from '@stories/AromaAtlasPrototype/views/evolution/designs/ceramic';
import { lunar } from '@stories/AromaAtlasPrototype/views/evolution/designs/lunar';
import { bamboo } from '@stories/AromaAtlasPrototype/views/evolution/designs/bamboo';

const styles = { A: lotus, F: inkCurrents, D: fan, G: ceramic, H: lunar, I: bamboo };
export type Variation = 1 | 2 | 3;

function readings(b: Brush, marks: Mark[], hover?: ProfilePoint) {
  const { ctx, frame, selection } = b;
  const trace = 'id' in selection ? selection.id : hover?.id;

  if (trace) {
    let last: Mark | undefined;

    for (const m of marks) {
      if (m.point.id !== trace) continue;

      if (last && (m.point.number ?? 0) === (last.point.number ?? 0) + 1) {
        b.line([last.point, m.point], paper, 6);
        b.line([last.point, m.point], ink, 2.1);
      }

      last = m;
    }
  }

  const scores: Mark[] = [];

  for (const m of marks) {
    const { point: p, color } = m;
    const focused = matches(selection, p);
    const traced = p.id === trace;
    const alpha = focused || traced ? 1 : 0.2;
    const r = clamp(frame.scale * 5.8, 3.8, 10) / frame.scale;
    b.disc(p, r + 1.6, paper, alpha);
    b.disc(p, r, ink, alpha);
    b.disc(p, r * 0.76, color, alpha);
    b.disc(p, r * 0.36, p.recorded ? ink : cream, alpha);

    if (traced || (focused && selection.kind !== 'all')) scores.push(m);
  }

  // Keep the exact point under the pointer. Crowded readings get a short leader.
  const occupied: { x: number; y: number }[] = [];
  const radius = clamp(frame.scale * 10, 8, 15);

  for (const m of scores) {
    if (m.x < 0 || m.y < 0 || m.x > frame.span || m.y > frame.height) continue;

    for (let i = 0; i < 62; i++) {
      const d = i === 0 ? 0 : radius * (2.5 + 0.35 * Math.sqrt(i));
      const x = m.x + d * Math.cos(i * 2.4);
      const y = m.y + d * Math.sin(i * 2.4);

      if (x < radius || y < radius || x > frame.span - radius || y > frame.height - radius) {
        continue;
      }

      if (occupied.some((v) => Math.hypot(v.x - x, v.y - y) < radius * 2.1)) continue;

      if (i && scores.some((v) => Math.hypot(v.x - x, v.y - y) < radius * 1.35)) continue;

      occupied.push({ x, y });
      ctx.globalAlpha = b.alpha;

      if (i) {
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(x, y);
        ctx.strokeStyle = paper;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = paper;
      ctx.stroke();
      ctx.fillStyle = paper;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 ' + Math.round(radius * 1.35) + 'px ' + tokens.font.body;
      ctx.fillText(m.point.recorded ? String(m.point.recorded) : '–', x, y + 0.35);
      break;
    }
  }
}

function rail(b: Brush, slots: Level[]) {
  const { ctx } = b;

  if (!slots.length || b.frame.columns > 1) return;

  ctx.lineWidth = 0.85;
  ctx.strokeStyle = tokens.color.controlLine;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.moveTo(slots[0].x, slots[0].y);

  for (const s of slots) ctx.lineTo(s.x, s.y);

  ctx.stroke();
}

// The existing stage already computed the projected hit areas, tooltip and camera.
// Fade only its surface into this drawing, on the very same measured canvas.
export function paintStudy(
  b: Brush,
  plate: Plate,
  variation: Variation,
  state: ProfileState,
  labels: Map<string, { name: string; color: string }>,
  slots: Level[],
  hover?: ProfilePoint,
) {
  const { ctx, frame, planes } = b;
  const progress = clamp((frame.lift - 0.06) / 0.43);

  if (!progress) return;

  ctx.save();
  ctx.globalAlpha = progress;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, frame.width, frame.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  b.alpha = progress;
  const draw = styles[plate][variation - 1];
  const marks: Mark[] = [];
  planes.forEach((plane, i) => {
    if (plane.points.length) draw(b, plane, i);

    for (const point of plane.points) {
      const tag = labels.get(point.id);

      if (tag) marks.push({ ...tag, point, ...frame.mark(point) });
    }
  });
  rail(b, slots);

  if (state.names) leaders(ctx, frame, marks, state.selection, hover?.id);

  readings(b, marks, hover);
  ctx.restore();
}
