export function shortcuts(current: number) {
  const first = Math.max(1, Math.min(current - 1, 18));
  return { numbers: [first, first + 1, first + 2], next: Math.min(current + 1, 20) };
}
export function toggleGroup(expanded: ReadonlySet<number>, number: number) {
  const next = new Set(expanded);
  if (next.has(number)) next.delete(number);
  else next.add(number);
  return next;
}
export function showDetails(draftId: string | undefined, openId: string | null, pending: boolean) {
  return !!draftId && (draftId === openId || pending);
}
export function phoneWheel(width: number, height: number, details: boolean) {
  return width > 570
    ? undefined
    : Math.max(32, Math.min(width - 32, Math.floor((height - 48) * (details ? 0.34 : 0.46))));
}
