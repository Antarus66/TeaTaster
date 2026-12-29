// Local pen drawings adapted from the approved Aroma Atlas plates.
export const paper = 'var(--tt-color-paper)';
export const soot = 'var(--tt-wheel-ink)';
export const seal = 'var(--tt-color-error)';
export const gilt = 'var(--tt-color-star)';
export const rad = Math.PI / 180;
export const series = (length: number) => Array.from({ length }, (_, i) => i);

// The SVG folds and the paper grain share the same pivot in a 1000-unit square.
export function fanGeometry(opening: number) {
  return { start: -96 * (1 - opening), sweep: 192 + 168 * opening, hinge: 42 * (1 - opening) };
}

export function polar(angle: number, r: number) {
  return [r * Math.sin(angle * rad), -r * Math.cos(angle * rad)];
}

export function arc(r: number, from: number, to: number) {
  return (
    'M' +
    polar(from, r) +
    ' A' +
    [r, r, 0, Math.abs(to - from) > 180 ? 1 : 0, to > from ? 1 : 0, ...polar(to, r)]
  );
}

export function sector(r: number, outer: number, half: number) {
  return (
    arc(outer, -half, half) +
    ' L' +
    polar(half, r) +
    ' A' +
    [r, r, 0, half > 90 ? 1 : 0, 0, ...polar(-half, r)] +
    'Z'
  );
}
