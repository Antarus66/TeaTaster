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

const stories = [
  'pages-selections--workspace',
  'pages-history--desktop',
  'pages-history--drawer',
  'pages-review--one-infusion',
  'pages-history--guest',
  'pages-history--library',
  'pages-history--profile',
  'pages-review--all-infusions',
  'foundations-tokens--overview',
  'pages-selections--empty',
  'organisms-historyfilters--board-11',
  'pages-live-tasting--english',
  'pages-live-tasting--ukrainian',
  'pages-history--phone',
  'organisms-historyfilters--board-15',
  'pages-selections--crowded',
  'pages-history--no-results',
  'pages-live-tasting--desktop-validation',
  'pages-history--comparison',
];

for (const board of boards) {
  board.story = stories[board.id - 1];
}
