# Proposal

## Why

Guests currently see only the configured wheel, and an exploratory pick starts a real tasting. Showing the same sample across three designs and eight infusions lets visitors see what recording a tea will give them before they start.

## What Changes

- Adopt **A · Three in a row, revision 2** (`tea-views-guest-landing--a`, [review evidence](design.md#approved-reference)). Show Citrus, Ripple pools and Cloudy Mountains with equal space on guest home. Omit Tea Room even when it is the live default.
- Begin with the eight-infusion Dian Hong sample selected. Guests can activate aromas on any of the three flat wheels to change the shared sample. Keep Dark honey, Malt and Cocoa powder as shortcuts.
- Make the next step visible. Vertical scrolling takes all three wheels through the same 2D and 3D views as Choose a wheel. The 3D view holds its angle as scrolling reaches the footer. Drag an individual sample to rotate it like a tasting or review. Provide direct controls and a reduced-motion path.
- **BREAKING** for the guest interaction. Replace tap-a-flavor-to-start on home with an explicit Start tasting action. Keep Resume, sign-in, draft recovery and the published default for actual tastings. Leave signed-in home and other routes intact.

## Capabilities

### New Capabilities

None. The existing guest home contract owns this experience.

### Modified Capabilities

- `frontend-compatibility` covers the responsive guest home, shared sample, navigation and scroll sequence.
- `aroma-tasting-layout` distinguishes the guest demonstration from fixed wheel interaction in tastings.
- `tasting-drafts` separates trying sample aromas from starting or resuming a tasting.
- `tasting-styles` distinguishes the featured artwork from the configured Cloudy Mountains default.

## Impact

The frontend shell owns the guest branch of `/`. Reuse design system controls, sample data and projection renderers before composing the page. Preserve draft, account, localization, catalog access and entitlement contracts. No new dependency, API, backend, storage format or flag is needed. Update permanent Storybook stories, wheel catalog links, reviewed guest visuals and browser journeys that depend on a first pick from home.

**Parallel implementation.** No outstanding hard prerequisite was found on `origin/main` at `3a9281e7`. This change owns the guest branch in `frontend/src/features/shell/components/Home/`, the controlled sample in `frontend/src/design-system/`, guest examples in `frontend/stories/shell/History.stories.tsx` and their checks in `frontend/browser/`. Coordinate shared renderer work with `add-sea-of-mist-profiles`, `consolidate-wheel-frontend-architecture` and `deduplicate-wheel-compositions`. Reconcile default and preview rules with `manage-named-wheels` and `unify-wheel-editions`. Keep one editor for Home and `History.stories.tsx` during `add-tasting-history-calendar` and `add-tasting-history-profiles`. Serialize changes to `frontend/stories/wheelCatalog/` and `frontend/.storybook/wheels/` with `organize-wheel-design-catalog` and guest journey edits with `complete-production-authentication` and `verify-public-launch-readiness`. The [design](design.md) defines the shared interfaces and integration checks.
