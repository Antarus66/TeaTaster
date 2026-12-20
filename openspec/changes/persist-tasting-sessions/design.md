# Design

## Context

A browser draft has one pinned version and reversible local state. The Save form is the first point where tea and brewing data are required or offered. See the [proposal](proposal.md) and [behavior contract](specs/tasting-storage/spec.md).

## Goals / Non-Goals

**Goals**

Guarantee one durable result for an explicit submission and consistent readback.

**Non-Goals**

Background sync and edits to picked aromas or the start time are excluded.

## Decisions

1. After login, show an existing tea picker or inline creation form. Persist unfinished metadata and separate optional session and numbered parameter maps locally. Build an explicit request from the visible mode only. Disabled mode sends distinct leaves and session measurements. Tracked mode sends numbered groups with nonempty leaf lists and optional measurements. Validate positive quantities where supplied, integer 1–5 ratings and numbers 1–20. Reject mixed modes.

2. Use Tasting with owner, draft UUID, tea, wheel version, started_at, saved_at, notes, rating and mode. Store one ObservationGroup per recorded infusion or a single unnumbered group with a reserved internal key of zero. Put measurement columns on groups and enforce unique (group, node) and (tasting, key). Check membership against the pinned tree, never the active head. Enforce mode consistency in the transaction.

3. POST /api/v1/tastings/ locks the owner for the short creation transaction, checks unique (owner, draft UUID) and compares the canonical request fingerprint before creating anything. Return the original result for the same payload and conflict on changed retries. Validate tea ownership and status under lock. Commit inline tea, tasting, groups and picks together. A lost response retries the frozen payload. Clear only a matching acknowledged local draft.

4. GET and PATCH /api/v1/tastings/{id}/ use owner scope. Allow only notes, rating and parameters for existing groups on PATCH. Apply tea corrections through the collection. Register private sessions for administrator inspection with immutable observation fields.

## Risks / Trade-offs

A local clock may differ from server time → keep both timestamps. Retry after concurrent editing → surface conflict and preserve local changes. Hidden values leaking into saves → construct a strict mode-specific payload and test negative cases.

## Migration Plan

Deploy constraints and API before the Save UI. Disable new writes on rollback while retaining confirmed sessions and browser draft compatibility.
