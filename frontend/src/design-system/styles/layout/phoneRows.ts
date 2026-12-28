// Only use the space occupied by an inline notice to shrink the wheel.
// Keep up to two control rows reachable on short screens.
export function phoneRows(diameter: number | undefined, footer: boolean) {
  if (diameter === undefined) return undefined;

  const smallest = `max(0px, ${diameter}px - var(--notice-height, 0px))`;
  const controls = 'min(var(--notice-height, 0px), 2 * var(--tt-size-target))';
  return `auto minmax(${smallest}, ${diameter}px) minmax(${controls}, 1fr)${footer ? ' auto' : ''}`;
}
