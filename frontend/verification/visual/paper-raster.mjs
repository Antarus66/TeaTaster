import { createHash } from 'node:crypto';
import { referenceHost } from '#verification/visual/reference-host.mjs';

// Each pair identifies two complete decoded RGBA frames. Changing the
// reference invalidates its alternate, even if the paper strip stays the same.
const root = referenceHost('darwin', 'arm64');
const frames = new Map([
  [
    root + '1-workspace.png',
    {
      reference: 'ed6cc75b984cf208510ef560c687021de19622ddbde86a0e9b94b00a274fc397',
      alternate: 'ae98a8933930c96de1669a79ea1bb35195353e39173be64a6383fb759499c717',
    },
  ],
  [
    root + '18-desktop-uk.png',
    {
      reference: 'ee03688884809106aceae24ae00e20b26632d9653b14e00e96840f13b89c53db',
      alternate: 'd05cb714e6e995e126839ce7c639128bcc2a78c7e1985118caf45dac8e327fb7',
    },
  ],
]);

function digest(rgba) {
  return createHash('sha256').update(rgba).digest('hex');
}

export function matchesPaperRaster(path, expected, actual, width, height) {
  const pair = frames.get(path);

  if (!pair || width !== 1440 || height !== 900) return false;

  return digest(expected) === pair.reference && digest(actual) === pair.alternate;
}
