# Presentation boundaries

Timeline owns queries, request cancellation, pending status and paging. HistoryFilters receives query, types, data and onApply(next). HistoryResults accepts data, pending, error, filtered, clear and start. MemberHeading receives ready, start and optional resume. Keep sample data in tests/historyViews.test.jsx and feature stories.

Private detail owns its actions, passed as an optional React node to Result. Public review stays outside session providers. Result and ReviewWheel own review layout. MetadataForm accepts controlled value, keys and change from both correction and live entry. Save and Tracking own their respective single controllers. AromaList accepts selected choices and optional disclosure controls from the live route. See tests/review.test.jsx and tests/metadata.test.jsx for data examples.

Shared navigation, layout, metadata fields and wheel presentation belong to the migration. Keep feature styles and stories colocated. Each feature imports production visual components from design-system. Only the Storybook setup and subsequently the verification change update package files.
The ua preference and payload key map to uk-UA for dates and plurals via src/shared/i18n/format.ts. Use countLabel for counts and tastingDate for history or review.
