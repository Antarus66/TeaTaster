import sharp from 'sharp';
import { writeFile, readFile } from 'node:fs/promises';

// Compare decoded pixels so PNG metadata or compression changes are immaterial.
export async function compare(expectedPath, actual, outputPath) {
  const expected = await readFile(expectedPath);
  const decode = (image) => sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [a, b] = await Promise.all([decode(expected), decode(actual)]);
  if (a.info.width === b.info.width && a.info.height === b.info.height && a.data.equals(b.data))
    return;
  await Promise.all(
    ['expected', 'actual'].map((name, i) =>
      writeFile(outputPath(name + '.png'), i ? actual : expected),
    ),
  );
  const width = Math.max(a.info.width, b.info.width),
    height = Math.max(a.info.height, b.info.height);
  const diff = Buffer.alloc(width * height * 3);
  let changed = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = (y * a.info.width + x) * 4,
        j = (y * b.info.width + x) * 4;
      if (
        x >= a.info.width ||
        x >= b.info.width ||
        y >= a.info.height ||
        y >= b.info.height ||
        a.data.readUInt32LE(i) !== b.data.readUInt32LE(j)
      ) {
        diff[(y * width + x) * 3] = 255;
        changed++;
      }
    }
  await sharp(diff, { raw: { width, height, channels: 3 } })
    .png()
    .toFile(outputPath('diff.png'));
  throw new Error(
    changed + ' pixels differ from ' + expectedPath + ' — see ' + outputPath('diff.png'),
  );
}
