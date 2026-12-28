# Select versioned tasting wheels

## Why

Different tea wheels can organize and offer different aromas. A temporary display preference loses the original presentation on review and cannot describe which choices were available when the taster saved.

## What Changes

- Publish reusable wheel, family and aroma relationships as immutable editions. Start new tastings on an administrator's selected free wheel, initially Minimalist. Preserve the existing Classic wheel as T room and retain Lotus folio as free.
- Use approved Storybook `pages-prototypes-wheel-picker--d` revision 4. The top bar opens Wheel, with square cards on wide screens, horizontal phone rows and a hover-only wheel, profile and 3D sample journey. Keep three premium samples preview-only. Exclude subscriptions, billing, email and confirmation steps.
- Reconcile draft picks by aroma identity with optional immediate undo. Pin saved results to their original content and artwork independently of future eligibility and picker visibility.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `wheel-catalog` supports reusable membership, parallel publications and one free default.
- `tasting-styles` replaces the temporary Style action with the approved wheel gallery and previews.
- `tasting-wheel` supports intentional draft changes and immutable reviews.
- `tasting-drafts` preserves compatible observations and provides undo.

## Impact

Django wheels owns catalog data, publications and staff administration. Tastings checks submitted versions and returns pinned private detail. The frontend design system owns the gallery, artwork and profile workspace. The tasting feature owns draft changes, storage and recovery. The shell reads the current version. Extend existing v2 current and pinned wheel reads and private tasting detail additively. Preserve save inputs, retry receipts and public privacy. Verify those reads, save, retry and public review through strict `npm run api:verify`.

**Parallel implementation.** No prerequisite change is outstanding. One change owns the contract. Separate catalog, shared design system and tasting worktrees may proceed against the agreed interfaces. Shared components precede dependent screen integration. The coordinator owns generated contracts, strict API evidence, gateway tests and final integration. Serialize edits with `complete-sharing-privacy` on public projections, `implement-account-data-management` on historical consumers and the launch plans on shared test infrastructure. No deployment edits, flag activation or changes to the independent wheel studies.
