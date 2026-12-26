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
