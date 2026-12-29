export function placeCards(heights: readonly number[], gap: number) {
  const next = [0, 0];
  return heights.map((height) => {
    const index = next[0] <= next[1] ? 0 : 1;
    const top = next[index];
    next[index] += height + gap;
    return { column: index + 1, top };
  });
}
