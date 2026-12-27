// Run from frontend with node src/design-system/assets/favicon.mjs.
import { writeFileSync } from 'node:fs';

import sharp from 'sharp';

// The pale edge separates the leaf from dark tabs. Keep the outside transparent.
const leaf = 'src/design-system/assets/favicon.svg';

// ICO directory entries point to lossless RGBA frames at native tab sizes.
const sizes = [16, 32, 48, 64];
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
const frames = [];
let offset = header.length;

for (const [index, size] of sizes.entries()) {
  const frame = await sharp(leaf).resize(size).png().toBuffer();
  const entry = 6 + index * 16;
  header[entry] = size;
  header[entry + 1] = size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(frame.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  frames.push(frame);
  offset += frame.length;
}

writeFileSync('public/favicon.ico', Buffer.concat([header, ...frames]));
