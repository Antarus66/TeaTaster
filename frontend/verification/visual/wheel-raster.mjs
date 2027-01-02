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

// Match the complete decoded frames for the two reviewed macOS glaze rasters.
export function matchesRunnerWheel(path, expected, actual, width, height) {
  if (path === 'verification/references/5-guest.png' && width === 1440 && height === 900) {
    const digest = (pixels) => createHash('sha256').update(pixels).digest('hex');
    return (
      digest(expected) === '2c1c69ea1b51125823f3755a007ad32ba43ab61892ab3a22c1bf2bd0be9688c4' &&
      digest(actual) === 'b4e34f31bb45e30248eff187978f20402564fad302864c7bdaefe293670b6f68'
    );
  }

  if (
    path === 'verification/references/linux-x64/5-guest.png' &&
    width === 1440 &&
    height === 900
  ) {
    const digest = (pixels) => createHash('sha256').update(pixels).digest('hex');
    return (
      digest(expected) === '9096955692b27107e2cdc3bde17f64b7d264a61a43e95082024b0666923f02cc' &&
      digest(actual) === '788768fe9985e5c9941a219f4be08cad8efed22e30ecaf1e5e1a1e8184ae756e'
    );
  }

  // Chromium renders the rounded corners of the folded infusion button
  // with either of two complete macOS rasters. All other pixels must match.
  if (
    process.platform === 'darwin' &&
    width === 390 &&
    height === 844 &&
    [
      'verification/references/12-phone-tasting.png',
      'verification/references/13-phone-uk.png',
    ].includes(path)
  ) {
    const foldedInfusion = [
      [23, 661, 0xe7e2d4ff, 0xe6e0d4ff],
      [366, 661, 0xe7e2d4ff, 0xe6e0d4ff],
      [367, 661, 0xc3b8a2ff, 0xc2b8a2ff],
      [22, 662, 0xf1ece3ff, 0xf0ece3ff],
      [23, 662, 0xc3b9a1ff, 0xc2b8a2ff],
      [366, 662, 0xc2b7a1ff, 0xc2b8a1ff],
      [367, 662, 0xf4efe5ff, 0xf3efe6ff],
    ];
    return matchesFrame(foldedInfusion, expected, actual, width);
  }

  const root = 'verification/references/linux-x64/';

  if (!path.startsWith(root) || expected.length !== width * height * 4) return false;

  const patterns = patternsFor(path.slice(root.length), width, height);

  if (!patterns) return false;

  return patterns.some((changes) => matchesFrame(changes, expected, actual, width));
}
