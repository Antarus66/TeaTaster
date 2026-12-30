import { strict as assert } from 'node:assert';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { compare } from '#verification/pixels.mjs';
import { referenceHost } from '#verification/visual/reference-host.mjs';
import { markerFrames, matchesHistoryMarkers } from '#verification/visual/history-raster.mjs';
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
        [603, 492, -1],
        [861, 534, -1],
      ],
    ],
    ['5-guest.png', 1440, 900, [[861, 534, -1]]],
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

test('the reordered guest board rejects legacy Ripple pools edge changes', async () => {
  const path = referenceHost('linux', 'x64') + '5-guest.png';
  const original = await sharp(path).ensureAlpha().raw().toBuffer();
  const runner = Buffer.from(original);

  for (const [x, y] of [
    [428, 534],
    [170, 492],
  ]) {
    runner[(y * 1440 + x) * 4 + 2]--;
    assert.equal(matchesRunnerWheel(path, original, runner, 1440, 900), false);
  }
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

test('history accepts only an entire observed set of dot edges on its original boards', async () => {
  const mac = referenceHost('darwin', 'arm64');
  assert.equal(markerFrames.size, 6);

  for (const [path, changes] of markerFrames) {
    const count = path.endsWith('3-library-drawer.png')
      ? path.includes('linux-x64')
        ? 16
        : 20
      : 23;
    assert.equal(changes.length, count);
    const expected = await sharp(path).ensureAlpha().raw().toBuffer();
    const actual = Buffer.from(expected);

    for (const [x, y, before, after] of changes) {
      assert.ok(x >= 1078 && x <= 1091 && y >= 526 && y <= 528);
      assert.equal(matchesHistoryMarkers(path, expected, actual, 1440, 900), false);
      const offset = (y * 1440 + x) * 4;
      assert.equal(expected.readUInt32BE(offset), before);
      actual.writeUInt32BE(after, offset);
    }

    assert.equal(matchesHistoryMarkers(path, expected, actual, 1440, 900), true);
    assert.equal(matchesHistoryMarkers(path, expected, actual, 900, 1440), false);
    assert.equal(
      matchesHistoryMarkers(mac + '19-comparison.png', expected, actual, 1440, 900),
      false,
    );
    actual[0] ^= 1;
    assert.equal(matchesHistoryMarkers(path, expected, actual, 1440, 900), false);
  }
});
