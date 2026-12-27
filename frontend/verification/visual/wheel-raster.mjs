// Each entry is one complete observed Linux raster, stored as a lossless
// delta (x, y, reference RGBA, runner RGBA). Never mix individual pixels
// from different runs. See the run links in verification/README.md.
const review = [[468, 361, 0xa48b58ff, 0xa48c58ff]];
const workspaceEdge = [[942, 337, 0xe5aa97ff, 0xe5aa96ff]];
const workspace = [
  ...review,
  ...workspaceEdge,
  [930, 412, 0xefdfa7ff, 0xefdfa8ff],
  [974, 441, 0xefdfa7ff, 0xefdfa8ff],
];
const guest = [[786, 343, 0xd6b571ff, 0xd6b570ff]];
const guestEdges = [
  [1314, 410, 0xc9bd9eff, 0xc9bd9dff],
  [1113, 645, 0xce847bff, 0xce847aff],
  [1287, 654, 0xefd297ff, 0xefd298ff],
  [1186, 683, 0xefd297ff, 0xefd298ff],
  [1164, 747, 0xce847bff, 0xce847aff],
];
const phone = [
  [110, 199, 0xd7b097ff, 0xd7b096ff],
  [312, 442, 0xefd297ff, 0xefd298ff],
];

const desktopBoards = new Map([
  ['1-workspace.png', [workspace, workspaceEdge]],
  ['4-review-single.png', [review]],
  ['5-guest.png', [guest, guestEdges]],
  ['8-review-all.png', [review]],
  ['10-empty.png', [workspace, workspaceEdge]],
  ['16-crowded.png', [workspace, workspaceEdge]],
  ['18-desktop-uk.png', [workspace, workspaceEdge]],
]);
const phoneBoards = new Map([
  ['12-phone-tasting.png', [phone]],
  ['13-phone-uk.png', [phone]],
]);

function patternsFor(board, width, height) {
  if (width === 1440 && height === 900) return desktopBoards.get(board);

  if (width === 390 && height === 844) return phoneBoards.get(board);
}

export function matchesRunnerWheel(path, expected, actual, width, height) {
  const root = 'verification/references/linux-x64/';

  if (!path.startsWith(root) || expected.length !== width * height * 4) return false;

  const patterns = patternsFor(path.slice(root.length), width, height);

  if (!patterns) return false;

  return patterns.some((changes) => {
    const runner = Buffer.from(expected);

    for (const [x, y, before, after] of changes) {
      const offset = (y * width + x) * 4;

      if (runner.readUInt32BE(offset) !== before) return false;

      runner.writeUInt32BE(after, offset);
    }

    return runner.equals(actual);
  });
}
