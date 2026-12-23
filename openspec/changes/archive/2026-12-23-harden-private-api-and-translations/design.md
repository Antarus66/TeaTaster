# Design

## Context

[Collection](../../../../backend/tea/teas.py) already orders by name and ID. [Trash](../../../../backend/tea/trash.py) orders by deletion time alone and locks eligible rows for purge. The [collection](../../../../frontend/pages/collection.tsx), [Save picker](../../../../frontend/components/Save.tsx) and [bin](../../../../frontend/components/TastingBin.tsx) consume arrays. [Browser fetch](../../../../frontend/components/session.tsx) requests no-store, while the review found no corresponding server policy on four reads.

## Goals / Non-Goals

Bound work per request, make private caching explicit and remove the recorded dependency advisory. Preserve the existing screens, confirmation, translations and owner checks. Exclude new pagination controls, timeline format changes, link policy, draft retention and deployment sign-off.

## Decisions

### Agree on a shared contract first

Use fixed pages of 100 as an initial ceiling. Return `{"results": [], "next": null}` for an empty list. A continuation uses the same relative endpoint and filters with the encoded `cursor` parameter. Keep existing item fields and write responses. Check example first, final, empty and invalid pages against serializer and frontend fixture tests before independent implementation. Update OpenAPI and client mocks together.

Apply owner and archive filters before ordering and slicing. Fetch at most 101 rows to detect continuation. Use keyset comparisons on ascending name and ID for teas and descending deletion time and ID for trash. Offset pagination can skip records after deletions. Use a signed, versioned cursor scoped to owner, route and normalized archive flag. Keep private names and timestamps out of URLs by carrying a boundary ID and resolving its ordering values within the scoped queryset. Return 400 on invalid or unavailable boundaries. Verify authorization on every page.

### Preserve complete lists and safe deletion

A shared typed reader follows pages sequentially using the existing request helper, preserving the original path and query. Publish results only after completion. Cancel or discard obsolete reads on account, filter, component or refresh changes. Reject repeated cursors, duplicate IDs and malformed responses. Route failures through existing error and retry states. Reuse existing design-system controls and [History stories](../../../../frontend/stories/History.stories.tsx) unchanged in appearance.

Validate the raw purge list length before locking. Keep the existing transaction per request, stable lock order, owner and deleted-state checks and 204 for a valid batch with no matches. Split the exact confirmed IDs into sequential groups of 100. Never replace the selection with a later query. Stop on failure, clear confirmation, invalidate stale rows and reload. If reload fails, retain the existing retry state with no destructive action available. A new purge requires new confirmation.

### Apply cache directives once

Use narrowly scoped Django response middleware in shared settings for the tea, tasting and trash path families under `/api/v1/`. Cover errors and redirects as well as successful views, including failures before DRF dispatch. Merge directives with Django cache helpers, remove contradictory public caching and preserve Vary. A blanket rule would also affect assets. Keep session, share and wheel policies intact. Exercise the normal stack and disposable gateway separately from staging.

### Upgrade bundled localization independently

The [maintainer advisory](https://github.com/i18next/i18next/security/advisories/GHSA-6jcc-5g8w-32mx) identifies 26.3.4 as the fix. Select a compatible patched stable release at or above that version, regenerate the npm lock and check react-i18next peer compatibility. Avoid forcing incompatible peers. Keep [bundled resources](../../../../frontend/i18n/i18n.ts), en/ua keys, fallback and browser preference behavior. Verify both production and full audits against the advisory ID.

## Risks / Trade-offs

- Full traversal still scales with account size. Measure requests and latency against the data budget, including 429 recovery. A visible incremental interface needs separate design selection.
- Concurrent edits can move records between pages. Guarantee complete traversal for unchanged lists, refresh after mutations and never interpret a failed read as an empty result.
- Batches commit independently. Completed deletions are permanent. Test interruption, ambiguous responses, duplicate submissions and concurrent restores before rollout.

## Migration Plan

Publish the breaking contract in the API documentation, identify other consumers and coordinate a single API and frontend cutover. Drain older clients and refresh cached bundles before reopening writes. Exercise existing array fixtures converted to pages, two accounts and a multi-batch purge on disposable data. No schema migration is expected. If checks fail, keep writes closed and roll back the client and API together. Reconcile committed batches from protected records. Dependency rollback reopens finding 6. Keep the deployment approval process separate.
