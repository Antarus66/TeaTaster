import { strict as assert } from 'node:assert';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { compare } from '#verification/pixels.mjs';
import { referenceHost } from '#verification/visual/reference-host.mjs';

test('only the two reviewed hosts have references', () => {
  assert.equal(referenceHost('darwin', 'arm64'), 'verification/references/');
  assert.equal(referenceHost('linux', 'x64'), 'verification/references/linux-x64/');
  assert.throws(() => referenceHost('linux', 'arm64'), /Unsupported/);
});

test('one unexpected pixel is a failure with all three artifacts', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'tea-pixel-'));
  const path = (file) => join(folder, file);

  try {
    const pixel = (v) =>
      sharp({
        create: { width: 1, height: 1, channels: 3, background: { r: v, g: 0, b: 0 } },
      }).png();
    await pixel(0).toFile(path('ref.png'));
    await assert.rejects(compare(path('ref.png'), await pixel(1).toBuffer(), path), /1 pixels/);
    assert.deepEqual((await readdir(folder)).sort(), [
      'actual.png',
      'diff.png',
      'expected.png',
      'ref.png',
    ]);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
