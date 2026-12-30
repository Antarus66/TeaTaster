import { AromaTree } from '@/shared/models/wheel';
import { drawing } from '@/design-system/profile/styles/appearance';
import {
  flowingTree,
  minimalTree,
  profileTree,
} from '@/design-system/organisms/StyleGallery/WheelPreview/spring';
import { expect, it } from 'vitest';
import { wheelPresentation } from '@/design-system/organisms/AromaCircle/categories/presentation';

it.each([
  ['minimalist', 580, true, 'list'],
  ['minimalist', 581, true, 'center'],
  ['minimalist', 356, false, 'none'],
  ['classic', 358, false, 'none'],
  ['lotus', 358, false, 'none'],
  ['shino', 620, false, 'list'],
  ['shino', 621, false, 'none'],
  ['cloudy-mountains', 620, false, 'list'],
  ['cloudy-mountains', 621, false, 'none'],
  ['citrus', 620, false, 'list'],
  ['citrus', 621, false, 'none'],
  ['brush', 358, true, 'none'],
  ['ripple', 358, true, 'none'],
  ['folds', 358, true, 'fan'],
  ['folds', 840, false, 'fan'],
] as const)(
  'uses the visible %s drawing at %i px (Flowing hues %s)',
  (style, width, flowing, expected) => {
    const face = flowing ? 'flowing' : undefined;
    expect(wheelPresentation(style, width, { face, locked: true }).destination).toBe('none');
    expect(wheelPresentation(style, width, { face }).destination).toBe(expected);
    expect(wheelPresentation(style, width, { face, miniature: true }).destination).toBe('none');
    expect(wheelPresentation(style, width, { face, projection: true })).toMatchObject({
      compact: false,
      destination: 'none',
    });
  },
);

it.each([
  [0, false, 'none'],
  [619, true, 'dialog'],
  [620, true, 'dialog'],
  [621, true, 'none'],
] as const)(
  'resolves a temporary Ink currents drawing at %i px',
  (width, inkBands, destination) => {
    expect(
      wheelPresentation('brush', width, { face: 'flowing', aromaTree: flowingTree }),
    ).toMatchObject({
      inkBands,
      destination,
      compact: destination === 'dialog',
    });
  },
);

it('respects the pinned public drawing, inner rings and passive surfaces', () => {
  const pinned = drawing(undefined, 'review', 7);
  const room = drawing(undefined, 'review', 10);

  if (!pinned || !room) throw Error('Missing published artwork');

  expect(wheelPresentation(pinned, 358, { aromaTree: flowingTree }).destination).toBe('dialog');
  expect(wheelPresentation(room, 358, { aromaTree: profileTree }).inkBands).toBe(false);

  for (const surface of [{ locked: true }, { miniature: true }, { projection: true }]) {
    expect(wheelPresentation(pinned, 358, { aromaTree: flowingTree, ...surface })).toMatchObject({
      destination: 'none',
      inkBands: false,
      compact: false,
    });
  }
});

it('preserves direct choices for ungrouped, mixed and ambiguous trees', () => {
  const mixed = new AromaTree(flowingTree.raw);
  mixed.children.push(mixed.leaves()[0]);
  const duplicate = new AromaTree(flowingTree.raw);
  duplicate.children.push(duplicate.children[0]);

  for (const aromaTree of [mixed, duplicate, minimalTree]) {
    expect(wheelPresentation('brush', 358, { aromaTree })).toMatchObject({
      destination: 'none',
      inkBands: false,
      compact: false,
    });
  }
});
