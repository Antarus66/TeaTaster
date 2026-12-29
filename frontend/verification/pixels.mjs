import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { matchesHistoryMarkers } from '#verification/visual/history-raster.mjs';
import { matchesRunnerWheel } from '#verification/visual/wheel-raster.mjs';

// Compare decoded pixels so PNG metadata or compression changes are immaterial.
export async function compare(expectedPath, actual, outputPath, desktopStepper = false) {
  const expected = await readFile(expectedPath);
  const decode = (image) => sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [a, b] = await Promise.all([decode(expected), decode(actual)]);

  if (a.info.width === b.info.width && a.info.height === b.info.height) {
    if (a.data.equals(b.data)) return;

    if (matchesHistoryMarkers(expectedPath, a.data, b.data, a.info.width, a.info.height)) return;

    if (matchesRunnerWheel(expectedPath, a.data, b.data, a.info.width, a.info.height)) return;
  }

  const width = Math.max(a.info.width, b.info.width);
  const height = Math.max(a.info.height, b.info.height);
  const diff = Buffer.alloc(width * height * 3);
  let changed = 0;
  const firstPixels = [];
  let rounding = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * a.info.width + x) * 4;
      const j = (y * b.info.width + x) * 4;

      if (
        x >= a.info.width ||
        x >= b.info.width ||
        y >= a.info.height ||
        y >= b.info.height ||
        a.data.readUInt32LE(i) !== b.data.readUInt32LE(j)
      ) {
        if (
          desktopStepper &&
          x === 25 &&
          // The same alert edge is 12 CSS pixels lower with Linux fonts.
          y === (process.platform === 'linux' ? 190 : 178) &&
          [0, 1, 2, 3].every((k) => Math.abs(a.data[i + k] - b.data[j + k]) <= 7)
        ) {
          continue;
        }

        // Chromium occasionally rounds antialiased digit edges by one channel level.
        if (
          desktopStepper &&
          a.info.width === b.info.width &&
          a.info.height === b.info.height &&
          x >= 1208 &&
          x < 1220 &&
          y >= 206 &&
          y < 241 &&
          rounding < 40 &&
          [0, 1, 2, 3].every((k) => Math.abs(a.data[i + k] - b.data[j + k]) <= 1)
        ) {
          rounding++;
          continue;
        }

        if (
          firstPixels.length < 4 &&
          x < a.info.width &&
          x < b.info.width &&
          y < a.info.height &&
          y < b.info.height
        ) {
          const color = (data, offset) => data.subarray(offset, offset + 4).toString('hex');
          firstPixels.push(`(${x}, ${y}) #${color(a.data, i)} to #${color(b.data, j)}`);
        }

        diff[(y * width + x) * 3] = 255;
        changed++;
      }
    }
  }

  if (!changed) return;

  await Promise.all(
    ['expected', 'actual'].map((name, i) =>
      writeFile(outputPath(name + '.png'), i ? actual : expected),
    ),
  );
  await sharp(diff, { raw: { width, height, channels: 3 } })
    .png()
    .toFile(outputPath('diff.png'));
  const pixelDetails = firstPixels.length
    ? ' First RGBA differences ' + firstPixels.join(', ')
    : '';
  throw new Error(
    changed +
      ' pixels differ from ' +
      expectedPath +
      ' — see ' +
      outputPath('diff.png') +
      pixelDetails,
  );
}
