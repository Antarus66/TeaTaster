import { createHash } from 'node:crypto';
import { referenceHost } from '#verification/visual/reference-host.mjs';

// Each pair identifies two complete decoded RGBA frames. Changing the
// reference invalidates its alternate, even if the paper strip stays the same.
const root = referenceHost('darwin', 'arm64');
const frames = new Map([
  [
    root + '1-workspace.png',
    {
      reference: 'c4f98c7f80c8bd6ec42f3d8c76fce93af5ac303c24b392a9c5a1a484063fa60c',
      alternate: 'ea9bb3f3c51a1904f5e150cbb3ad64afd2c940ae90979b1b896b71b3f6919102',
    },
  ],
  [
    root + '18-desktop-uk.png',
    {
      reference: '70a72c5b869310e77507efc79914d892c29bee93d882471d0dc6ab9790f4a5ac',
      alternate: 'c02209fd72e00f99087220acd4a45d9257923d6bdeda2f3977ba9865efdc2032',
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
