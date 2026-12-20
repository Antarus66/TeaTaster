# Redesign the tasting pages

## Why

Guests cannot try the wheel from home, tasters must cover it to record brewing details, and returning members must look past a large banner and seven filters to find records that omit their picks. The six desktop views in the Claude Design export show how to bring those tasks directly onto the pages.

## What Changes

- Give guests an introduction and interactive wheel, side by side where space permits. A flavor can start a draft with that first pick. Keep Start, sign-in and recovery available.
- Replace the transparent app bar with a compact header, left navigation drawer and anchored account menu. Move My teas and Trash into the drawer.
- On wide screens put tasting details and explicit Save on the left, the existing interactive wheel in the center and tracking with counted, removable picks on the right. On smaller screens switch between picks and inline details beside or below the wheel. Keep local recovery, the assignment matrix and safe retries.
- Put history first on signed-in home. Collapse filters into a single line and show each tea with its local date, optional producer and rating, and all distinct choices in their original colors.
- Give My teas an aligned list, row editing, on-demand creation and an archived-teas disclosure. Show name, type and producer while preserving any stored harvest year.
- Match the six desktop frames at 1440 × 900 and reflow all pages and menus for phones, tablets, rotation and browser zoom. Preserve English and Ukrainian, keyboard and touch access and edits across resizes. See the [comparison and responsive checks](design.md).

## Capabilities

### New Capabilities

None. The existing capabilities cover these flows.

### Modified Capabilities

- `frontend-compatibility` — guest entry page, shared header, drawer and profile.
- `tasting-drafts` — start from a guest wheel choice with replacement safeguards.
- `aroma-tasting-layout` — reserved header space, three regions, scrolling and narrow layout.
- `infusion-selection` — counted groups, current marker and occurrence removal.
- `tasting-storage` — inline tea selection, rating, notes, current brewing fields, validation and explicit submission.
- `tasting-history` — compact timeline, applied filters and version-specific card choices.
- `tea-collection` — inline management and private archived list.

## Impact

Next.js pages, shared navigation, draft and tasting components, translations and browser tests change. Django adds choices to the timeline and an archived-only tea query. Existing routes, active tea defaults, save payloads and stored records remain compatible.

The design-system board, a new component library, wheel artwork changes and separate redesigns of detail, shared results, Trash, authentication dialogs and admin pages are out of scope.
