export function matchesFrame(changes, expected, actual, width) {
  const runner = Buffer.from(expected);

  for (const [x, y, before, after] of changes) {
    const offset = (y * width + x) * 4;

    if (runner.readUInt32BE(offset) !== before) return false;

    runner.writeUInt32BE(after, offset);
  }

  return runner.equals(actual);
}
