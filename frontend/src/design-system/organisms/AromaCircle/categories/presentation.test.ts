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
