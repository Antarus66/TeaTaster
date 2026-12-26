export function phoneWheel(width: number, height: number, details: boolean, notice = false) {
  if (width > 570) return undefined;

  // Leave room for header, padding and gaps, summary, one visible control
  // and a scrollable footer (including errors, capped at 30%).
  // Reserve two more control rows for the fallback message and retry.
  const available = height - 48 - 52 - 44 - 44 - Math.ceil(height * 0.3) - (notice ? 88 : 0);

  return Math.max(
    32,
    Math.min(available, width - 32, Math.floor((height - 48) * (details ? 0.34 : 0.46))),
  );
}
