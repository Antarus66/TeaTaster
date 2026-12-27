// The pinned Linux Chromium produced distinct rasters on the
// build host and GitHub's x64 runner. Record the entire second pattern as a
// lossless delta (x, y, reference RGBA, runner RGBA) against each named board.
const review = [[468, 361, 0xa48b58ff, 0xa48c58ff]];
const workspace = [
  ...review,
  [942, 337, 0xe5aa97ff, 0xe5aa96ff],
  [930, 412, 0xefdfa7ff, 0xefdfa8ff],
  [974, 441, 0xefdfa7ff, 0xefdfa8ff],
];
const variants = new Map([
  ['1-workspace.png', workspace],
  ['4-review-single.png', review],
  ['5-guest.png', [[786, 343, 0xd6b571ff, 0xd6b570ff]]],
  ['8-review-all.png', review],
  ['10-empty.png', workspace],
  ['16-crowded.png', workspace],
  ['18-desktop-uk.png', workspace],
]);

export function matchesRunnerWheel(path, expected, actual) {
  const root = 'verification/references/linux-x64/';

  if (!path.startsWith(root)) return false;

  const changes = variants.get(path.slice(root.length));

  if (!changes || expected.length !== 1440 * 900 * 4) return false;

  const runner = Buffer.from(expected);

  for (const [x, y, before, after] of changes) {
    const offset = (y * 1440 + x) * 4;

    if (runner.readUInt32BE(offset) !== before) return false;

    runner.writeUInt32BE(after, offset);
  }

  return runner.equals(actual);
}
