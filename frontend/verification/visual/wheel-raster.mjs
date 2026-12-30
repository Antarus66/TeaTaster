import { createHash } from 'node:crypto';
import { matchesFrame } from '#verification/visual/frame.mjs';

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
const phone = [
  [110, 199, 0xd7b097ff, 0xd7b096ff],
  [312, 442, 0xefd297ff, 0xefd298ff],
];

const desktopBoards = new Map([
  ['1-workspace.png', [workspace, workspaceEdge]],
  ['4-review-single.png', [review]],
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
  // macOS Chromium can rasterize the ceramic glaze in two repeatable ways.
  // Match both complete decoded images so every pixel outside the wheel stays exact.
  if (path === 'verification/references/5-guest.png' && width === 1440 && height === 900) {
    const digest = (pixels) => createHash('sha256').update(pixels).digest('hex');
    return (
      digest(expected) === '857997c0e2f645d1676aac09c9bcb24ee6de0550c016ddcae6a34c0d7464e05b' &&
      digest(actual) === '9f4501c8a463fcc21acd22cb10c31a42245c69d906e6e3ecffe1b5643d9c500d'
    );
  }

  const root = 'verification/references/linux-x64/';

  if (!path.startsWith(root) || expected.length !== width * height * 4) return false;

  const patterns = patternsFor(path.slice(root.length), width, height);

  if (!patterns) return false;

  return patterns.some((changes) => matchesFrame(changes, expected, actual, width));
}
