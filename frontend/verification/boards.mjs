// Stable fixture keys, in export order. Capture at device scale 1.
export const boards = [
  'workspace',
  'history',
  'drawer',
  'review-single',
  'guest',
  'library',
  'profile',
  'review-all',
  'overview',
  'empty',
  'filter-panel',
  'phone-tasting',
  'phone-uk',
  'phone-history',
  'filter-sheet',
  'crowded',
  'no-results',
  'desktop-uk',
  'comparison',
].map((name, index) => ({
  id: index + 1,
  name,
  locale: [13, 18].includes(index + 1) ? 'ua' : 'en',
  viewport:
    index >= 11 && index <= 14
      ? { width: 390, height: 844 }
      : { width: 1440, height: index === 8 ? 3200 : 900 },
}));
