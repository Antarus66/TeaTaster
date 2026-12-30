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

// Each host has two reviewed, whole-frame ceramic glaze rasters.
const guestFrames = new Map([
  [
    'verification/references/5-guest.png',
    [
      '857997c0e2f645d1676aac09c9bcb24ee6de0550c016ddcae6a34c0d7464e05b',
      '9f4501c8a463fcc21acd22cb10c31a42245c69d906e6e3ecffe1b5643d9c500d',
    ],
  ],
  [
    'verification/references/linux-x64/5-guest.png',
    [
      'dd4c7c7b9085a5f8fb804caed85fe424215532cf0d106788775a6af9b21428e2',
      '32361c8d3e1ad0a4218a7722b5699894092e75a612f2649ec3cb30e04c3d136d',
    ],
  ],
]);

export function matchesRunnerWheel(path, expected, actual, width, height) {
  const guest = guestFrames.get(path);

  if (guest && width === 1440 && height === 900) {
    const digest = (pixels) => createHash('sha256').update(pixels).digest('hex');
    return digest(expected) === guest[0] && digest(actual) === guest[1];
  }

  const root = 'verification/references/linux-x64/';

  if (!path.startsWith(root) || expected.length !== width * height * 4) return false;

  const patterns = patternsFor(path.slice(root.length), width, height);

  if (!patterns) return false;

  return patterns.some((changes) => matchesFrame(changes, expected, actual, width));
}
