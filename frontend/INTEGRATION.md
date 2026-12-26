# Presentation boundaries

Use the [architecture guide](ARCHITECTURE.md) for directory roles and permitted imports.
The shell connects feature APIs. Keep a single owner for each state transition.

## History and collection

`useHistory` owns requests, cancellation, status and paging. Timeline supplies the
applied query to HistoryFilters. The filter form keeps edits local until Apply.
HistoryResults receives data, status and actions. MemberHeading receives Start
and Resume from the shell. Use [the history examples](tests/history/historyViews.test.jsx)
for sample data. The tea collection manages its own editor and mutations.

## Account and tasting

The shell supplies the account identity to Drafts. It passes draft cleanup callbacks
to the session provider. LiveWorkspace coordinates the draft, phone layout and
selected aromas. AromaList adapts selections for SelectionTray. Tracking retains
infusion assignments. Save validates measurements before the save service checks
the owner and revision and sends the stored payload.

## Review and sharing

PrivateReview supplies owner actions to the shared result display. Public review
runs outside the session and draft providers. The sharing feature manages public
grants. The shell supplies local recovery preferences to the privacy drawer.
MetadataForm accepts controlled values for correction and live entry. See the
[review tests](tests/review/review.test.jsx) and [metadata tests](src/design-system/organisms/MetadataForm/MetadataForm.test.jsx).

## Localization

The `ua` preference and payload key map to `uk-UA` for dates and plurals.
Use `countLabel` and `tastingDate` from [the locale helpers](src/shared/i18n/format.ts).

Use en, ua and cs for tea.language and API labels. Use en, uk and cs for
document languages and en-GB, uk-UA and cs-CZ for formatting. English is
the default. Only the application persists selections. Storybook uses its own
translation instance. The production wheel comes from seed_wheel and subsequent
publications. Local examples mirror the print edition. Read category and leaf
names from the pinned response. Timeline cards and filters already contain their
own choices. Only a legacy draft may need a pinned lookup. Keep its verified
labels outside the draft. A public result has its complete tree and no wheel ID.

The options in `src/shared/i18n/format.ts` drive selection, formatting and
wheel validation. A valid saved tree has every original v1 label and either
all or none of the labels for each later language. Recovery checks every
original name against the pinned version and stores public names per language.
Only show the retry notice if the selected language is missing. To add a
language, register its option and resources, supply reviewed catalog data,
regenerate the API types and check coverage. Keep the picker, history,
tasting and sharing components independent of the number of languages.
