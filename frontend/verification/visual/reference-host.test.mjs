import { strict as assert } from 'node:assert';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { compare } from '#verification/pixels.mjs';
import { matchesPaperRaster } from '#verification/visual/paper-raster.mjs';
import { referenceHost } from '#verification/visual/reference-host.mjs';
import { matchesRunnerWheel } from '#verification/visual/wheel-raster.mjs';

test('only the two reviewed hosts have references', () => {
  assert.equal(referenceHost('darwin', 'arm64'), 'verification/references/');
  assert.equal(referenceHost('linux', 'x64'), 'verification/references/linux-x64/');
  assert.throws(() => referenceHost('linux', 'arm64'), /Unsupported/);
});

test('only the complete reviewed Linux wheel raster matches its board', async () => {
  const root = referenceHost('linux', 'x64');
  const path = root + '1-workspace.png';
  const original = await sharp(path).ensureAlpha().raw().toBuffer();
  const runner = Buffer.from(original);
  const pixel = (x, y) => (y * 1440 + x) * 4;
  runner[pixel(468, 361) + 1]++;
  assert.equal(matchesRunnerWheel(path, original, runner, 1440, 900), false);
  runner[pixel(942, 337) + 2]--;
  runner[pixel(930, 412) + 2]++;
  runner[pixel(974, 441) + 2]++;
  assert.equal(matchesRunnerWheel(path, original, runner, 1440, 900), true);
  assert.equal(
    matchesRunnerWheel(root + '4-review-single.png', original, runner, 1440, 900),
    false,
  );
  assert.equal(
    matchesRunnerWheel('verification/references/1-workspace.png', original, runner, 1440, 900),
    false,
  );
  runner[pixel(469, 361)] ^= 1;
  assert.equal(matchesRunnerWheel(path, original, runner, 1440, 900), false);
  runner[pixel(469, 361)] ^= 1;
  runner[pixel(468, 361) + 1]++;
  assert.equal(matchesRunnerWheel(path, original, runner, 1440, 900), false);
});

test('runner edge patterns are exact and bound to the reviewed board size', async () => {
  const root = referenceHost('linux', 'x64');

  for (const [board, width, height, changes] of [
    ['1-workspace.png', 1440, 900, [[942, 337, -1]]],
    [
      '5-guest.png',
      1440,
      900,
      [
        [1314, 410, -1],
        [1113, 645, -1],
        [1287, 654, 1],
        [1186, 683, 1],
        [1164, 747, -1],
      ],
    ],
    [
      '12-phone-tasting.png',
      390,
      844,
      [
        [110, 199, -1],
        [312, 442, 1],
      ],
    ],
    [
      '13-phone-uk.png',
      390,
      844,
      [
        [110, 199, -1],
        [312, 442, 1],
      ],
    ],
  ]) {
    const path = root + board;
    const original = await sharp(path).ensureAlpha().raw().toBuffer();
    const runner = Buffer.from(original);
    const matches = () => matchesRunnerWheel(path, original, runner, width, height);

    for (const [x, y, blue] of changes) {
      assert.equal(matches(), false);
      runner[(y * width + x) * 4 + 2] += blue;
    }

    assert.equal(matches(), true);
    assert.equal(matchesRunnerWheel(path, original, runner, height, width), false);
    const png = await sharp(runner, { raw: { width, height, channels: 4 } })
      .png()
      .toBuffer();
    await compare(path, png, () => assert.fail('Reviewed frame rejected'));
    runner[0] ^= 1;
    assert.equal(matches(), false);
  }
});

for (const [board, changed] of [
  ['1-workspace', 914],
  ['18-desktop-uk', 917],
]) {
  test(board + ' accepts only the complete observed paper variation', async () => {
    const path = referenceHost('darwin', 'arm64') + board + '.png';
    const expected = await sharp(path).ensureAlpha().raw().toBuffer();
    const actual = Buffer.from(expected);
    const strip = await readFile(new URL('./fixtures/' + board + '.rgba', import.meta.url));
    const rowBytes = 6 * 4;
    assert.equal(strip.length, 207 * rowBytes);
    let count = 0;
    let first = -1;

    for (let y = 0; y < 207; y++) {
      const start = ((255 + y) * 1440 + 25) * 4;
      strip.copy(actual, start, y * rowBytes, (y + 1) * rowBytes);

      for (let i = start; i < start + rowBytes; i += 4) {
        if (actual.readUInt32BE(i) === expected.readUInt32BE(i)) continue;

        if (first === -1) first = i;

        count++;
        assert.equal(actual[i + 3], expected[i + 3]);

        for (let c = i; c < i + 3; c++) assert.ok(Math.abs(actual[c] - expected[c]) <= 1);
      }
    }

    assert.equal(count, changed);
    const matches = () => matchesPaperRaster(path, expected, actual, 1440, 900);
    assert.equal(matches(), true);
    const png = await sharp(actual, { raw: { width: 1440, height: 900, channels: 4 } })
      .png()
      .toBuffer();
    await compare(path, png, () => assert.fail('Reviewed paper variation rejected'));

    const linux = referenceHost('linux', 'x64') + board + '.png';
    assert.equal(matchesPaperRaster(linux, expected, actual, 1440, 900), false);
    assert.equal(matchesPaperRaster(path, expected, actual, 900, 1440), false);
    expected[0] ^= 1;
    assert.equal(matches(), false);
    expected[0] ^= 1;
    actual[0] ^= 1;
    assert.equal(matches(), false);
    actual[0] ^= 1;
    expected.copy(actual, first, first, first + 4);
    assert.equal(matches(), false);
  });
}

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
