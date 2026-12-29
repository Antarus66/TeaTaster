import { Mesh, MeshPhysicalMaterial, SRGBColorSpace, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { glazedCup } from '@stories/profile/glazedCup';
import { glazeData } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { align, Sculpture } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/scene';
import { stripPoint } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/strip';
import { initialCamera, projection } from '@/design-system/profile/projection/projection';
import { profileGeometry } from '@/shared/models/profile';
import type { ProfileGroup, ProfileState } from '@/shared/types/profile';

const model = profileGeometry(glazedCup, 'flowing');
const all = glazeData(model, { kind: 'all' });
const well = document.createElement('canvas');

function meshes(work: Sculpture) {
  const pieces: Mesh[] = [];
  work.scene.traverse((object) => {
    if (object instanceof Mesh) pieces.push(object);
  });
  return pieces;
}

test('midlines meet both measured points, swell between them, and lift monotonically', () => {
  for (const pair of all.pairs) {
    for (const [v, point] of [
      [0, pair.from],
      [1, pair.to],
    ] as const) {
      const { x, y, z } = point;
      expect(stripPoint(pair, 0.5, v)).toEqual({ x, y, z });
    }

    const left = stripPoint(pair, 0, 0.5);
    const right = stripPoint(pair, 1, 0.5);
    expect(Math.hypot(left.x - right.x, left.z - right.z)).toBeGreaterThan(35);
    expect(left.y).toBeGreaterThan(pair.from.y);
    expect(left.y).toBeLessThan(pair.to.y);
  }
});

const moss = (number: number): ProfileGroup => ({ number, picks: ['moss'], fields: [] });

test.each([
  { gap: 'absent', third: [] },
  { gap: 'empty', third: [{ number: 3, picks: [], fields: [] }] },
  { gap: 'other-only', third: [{ number: 3, picks: ['pear'], fields: [] }] },
])('two runs and their trim stay separate over an $gap infusion', ({ third }) => {
  const groups = [moss(1), moss(2), ...third, moss(4), moss(5)];
  const glaze = glazeData(profileGeometry({ ...glazedCup, groups }, 'flowing'), all.selection);
  const work = new Sculpture();
  work.update(glaze, well);
  expect(glaze.pairs.map(({ from, to }) => [from.number, to.number])).toEqual([
    [1, 2],
    [4, 5],
  ]);
  const pieces = meshes(work);
  expect(pieces).toHaveLength(3 + 2 * 2);

  for (const [i, pair] of glaze.pairs.entries()) {
    const positions = pieces[3 + 2 * i].geometry.getAttribute('position');
    const strip = Array.from({ length: positions.count }, (_, n) =>
      new Vector3().fromBufferAttribute(positions, n),
    );
    expect(Math.min(...strip.map((p) => p.y))).toBeCloseTo(pair.from.y);
    expect(Math.max(...strip.map((p) => p.y))).toBeCloseTo(pair.to.y);

    for (const { x, y, z } of [pair.from, pair.to]) {
      expect(strip.some((p) => p.distanceTo(new Vector3(x, y, z)) < 0.0001)).toBe(true);
    }
  }

  work.dispose();
});

test.each([true, false])(
  'an isolated measurement has only the glazed dish (tracking %s)',
  (tracking) => {
    const groups = [tracking ? moss(1) : { picks: ['moss'], fields: [] }];
    const glaze = glazeData(
      profileGeometry({ ...glazedCup, groups, tracking }, 'flowing'),
      all.selection,
    );
    const work = new Sculpture();
    work.update(glaze, well);
    expect(glaze.points).toHaveLength(1);
    expect(meshes(work)).toHaveLength(3);
    work.dispose();
  },
);

test('selection subdues other heights in place over the same textured base plane', () => {
  const work = new Sculpture();
  work.update(all, well);
  const pieces = meshes(work);
  const plate = pieces[0].material;

  if (!(plate instanceof MeshPhysicalMaterial)) throw Error('Expected physical glaze');

  expect(plate.map?.image).toBe(well);
  expect(plate.map?.colorSpace).toBe(SRGBColorSpace);
  expect(plate.clearcoat).toBeGreaterThan(0);

  const selected = glazeData(model, { kind: 'cell', number: 2, id: 'jasmine' });
  work.update(selected, well);
  const next = meshes(work);
  expect(next).toHaveLength(pieces.length);
  next.forEach((piece, i) => expect(piece).toBe(pieces[i]));
  const opacity = next.slice(3).map(({ material }) => {
    if (!(material instanceof MeshPhysicalMaterial)) throw Error('Expected physical glaze');

    return material.opacity;
  });
  expect(opacity.filter((alpha) => alpha > 0.5)).toHaveLength(4);
  expect(opacity.every((alpha) => alpha > 0)).toBe(true);
  work.dispose();
});

test('the orthographic camera keeps pearls and ribbon endpoints together throughout lift, orbit, zoom and resize', () => {
  const work = new Sculpture();
  const state: ProfileState = {
    view: 'tower',
    selection: all.selection,
    names: true,
    infusions: true,
    panel: 'table',
  };

  for (const [width, height, time, azimuth, tilt, zoom] of [
    [320, 500, 960, 0, 0, 1],
    [390, 600, 1610, 0.87, 0.35, 1.5],
    [390, 600, 2410, 0.87, 0.35, 1.5],
    [1080, 700, 2410, -2.01, 0.81, 1.7],
    [1080, 700, 2410, initialCamera.azimuth, initialCamera.tilt, 1],
  ]) {
    const rect = { width, height, left: 0, top: 0 };
    const frame = projection(rect, rect, { azimuth, tilt, zoom }, time, state, 425, 6);
    align(work.camera, frame);

    for (const p of all.points) {
      const projected = new Vector3(p.x, p.y, p.z).project(work.camera);
      const mark = frame.mark(p);
      expect(((1 + projected.x) * width) / 2).toBeCloseTo(mark.x, 8);
      expect(((1 - projected.y) * height) / 2).toBeCloseTo(mark.y, 8);
      expect(Math.abs(projected.z)).toBeLessThan(1);
    }
  }

  work.dispose();
});

test('the lift reuses a lighter mesh and restores inspection detail at the same endpoints', () => {
  const work = new Sculpture();
  work.update(all, well, true);
  const moving = meshes(work);
  expect(work.update(all, well, true)).toBe(false);
  expect(work.update(all, well, false)).toBe(true);
  const settled = meshes(work);
  expect(settled).toHaveLength(moving.length);

  for (const [i, mesh] of settled.entries()) {
    const before = moving[i].geometry.getAttribute('position');
    const after = mesh.geometry.getAttribute('position');
    expect(before.count).toBeLessThan(after.count);

    // Every strip starts at the same corner and ends at the opposite corner.
    if (i >= 3 && i % 2 === 1) {
      expect(new Vector3().fromBufferAttribute(before, 0)).toEqual(
        new Vector3().fromBufferAttribute(after, 0),
      );
      expect(new Vector3().fromBufferAttribute(before, before.count - 1)).toEqual(
        new Vector3().fromBufferAttribute(after, after.count - 1),
      );
    }
  }

  work.dispose();
});
