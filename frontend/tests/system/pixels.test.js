import { expect, test } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

import { compare } from '../../verification/pixels.mjs';

test('one altered pixel preserves reference and writes a diff', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'tea-pixel-'));
  const path = (name) => join(dir, name);
  try {
    const png = (value) =>
      sharp(Buffer.from([0, 0, 0, value, 0, 0]), { raw: { width: 2, height: 1, channels: 3 } })
        .png()
        .toBuffer();
    const before = await png(0);
    const after = await png(1);
    const file = path('reference.png');
    await writeFile(file, before);
    await compare(file, before, path);
    await expect(compare(file, after, path)).rejects.toThrow('1 pixels differ');
    expect(await readFile(file)).toEqual(before);
    expect(await readFile(path('actual.png'))).toEqual(after);
    expect(await readFile(path('expected.png'))).toEqual(before);
    expect(await readFile(path('diff.png'))).toEqual(await png(255));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
