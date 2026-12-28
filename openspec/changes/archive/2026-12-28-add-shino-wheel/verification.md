# Shino verification

This retrospective records local checks for the Shino implementation and its merge. It makes no production deployment claim.

## Approved rendering

The two option 05 captures matched the integrated renderer byte for byte with the same fixtures. Storybook covers Aroma circle / Shino / Live, Phone and Review, Profile scene / Shino Profile and Shino Tower, Style gallery / Free and Pages / Review / Saved Shino. Desktop and phone checks exercised view changes, zoom, rotation and infusion selection.

Before merge, design verification passed 448 unit tests, 511 Storybook checks and 19 visual boards. The application build and continuity check passed. The aggregate frontend command stopped at a formatting test timeout. All 40 architecture tests passed separately with a longer timeout. The strict API report recorded a valid 200 response for the v2Shino pinned wheel case.

## Merge evidence

Merge `d048570a` joined `e9a0550` with `21341d4`. TypeScript, frontend architecture and 55 targeted tests passed. Nine style journeys and the administrator availability journey passed through the disposable gateway. These cover selection by touch, the fixed hover preview and a saved tasting reopened in both projections.

The backend verification rerun passed 370 tests and 33 checks without the historical adapters. It checked 23 migrations and 401 stable catalog identifiers across two seed runs. The populated upgrade exercised six wheel versions and read-only rollback. The wheels package owns publication and authorization. No new backend exception or allowance was introduced.

## Scope of this record

The Shino change uses the existing response schema. This documentation pass adds no API fields, services or generated types. The evidence above belongs to the implementation and merge revisions. Later changes on main have their own verification scope.

## Combined catalog verification

Commit `b316acac` joined the Shino tier migration to the Citrus migration.
Initialization and the one-time upgrade select Shino. Later seeds preserve the
administrator’s choice. Shino, Citrus and Tea Room were free in the local
catalog. New Glazed Cup and Lotus folio publications require both the premium
grant and the release flag. Earlier free versions remain usable by pinned drafts.

The populated upgrade passed from both migration histories through
`0023_citrus_shino`. It preserved existing records and exact save retries.
Two seed runs retained 461 catalog identifiers. The backend checks passed
379 tests and 33 more with historical adapters disabled. Strict API verification
at `b316acac` passed 309 cases and 210 retired route denials.

The picker passed 16 browser journeys with the flag enabled and four release
checks with it disabled. All 593 unit tests and 571 Storybook checks passed.
Two desktop boards intermittently differed by one color level along the left
edge. All 19 boards passed together on rerun with the original references.
The application build and coverage checks passed.

The [Citrus verification record](../2026-12-28-add-painted-citrus-wheel/verification.md#combined-catalog-recheck)
covers the saved administrator choice and a draft using a different wheel.
