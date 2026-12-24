# Design

## Context

The [current module (original `tea/tastings.py`)](../../../../backend/tea/features/tastings) implements both the save protocol and the private timeline. The [storage contract](../../../specs/tasting-storage/spec.md) protects retries. The [history contract](../../../specs/tasting-history/spec.md) protects historical labels, owner filters and paging.

## Goals / Non-Goals

**Goals**

Separate read queries, corrections, validation and saves. Give sharing and trash narrow imports without changing their behavior.

**Non-goals**

Keep ratings, observation semantics, receipts, timestamps, conflict handling and the SQL access pattern. Leave trash and link operations to the next change.

## Decisions

### 1. Keep the HTTP boundary thin

Use `backend/tea/features/tastings/`. Put list/create and detail views in `views.py`. Preserve the existing combined routes, schema annotations, examples and explicit `timeline` operation ID. Keep permissions, request extraction, error translation and responses in views.

Split serializers by submission, metadata, history and detail if one module obscures these roles. Retain the public import surface in `serializers.py` or `serializers/__init__.py`. Export `TastingSummarySerializer` and `ObservationGroupSerializer`. Keep group output free of private fields. Preserve schema names and the difference between absent, empty and null fields.

Use strict fields for actual integers, booleans and positive finite measurements. Preserve rating and intensity bounds of 1 through 5. Keep notes untrimmed with the 20,000 character limit. Require exactly one existing or inline tea. Isolate reusable rules in `validators.py`.

| Rule | Required behavior |
| --- | --- |
| Tracked observations | Require distinct infusion numbers from 1 through 20. Allow gaps. |
| Untracked observations | Require one unnumbered group. Retain internal key zero. |
| Picks | Require nonempty, unique leaf IDs per group from the pinned wheel. Accept later retirement. |
| Intensities | Accept optional values for picked outer leaves in that group only. Detect duplicate normalized UUID keys. Omit unset values. |

### 2. Preserve transaction order

Keep preliminary parsing separate from full validation. Use explicit service inputs and a result with the record and creation status. A validation callback can defer DRF validation until the service needs a new submission. Pass a callable over the payload, never the request. Keep the service independent of DRF imports. Preserve error precedence and rollback.

1. Start one atomic operation. Acquire the owner row lock before checking prior submissions.
2. Fingerprint the original parsed input with the existing sorted compact JSON representation. Preserve the existing digest algorithm. Parse the draft UUID.
3. Look up the owner and draft across all states, including trash. Return the original receipt with 200 for a match. Return 409 for different content.
4. Only for a new draft, run full validation against the pinned version. Lock an existing active tea for that owner or create the inline tea.
5. Write the tasting, each observation group and its picks with optional strengths. Return 201 for creation. Roll back every write on failure.

Do not fingerprint normalized serializer output. A replay after a tea archive must return the original result. Add a regression test for that case and one for changed invalid content under an existing draft.

For corrections, lock the active owner row first. Limit PATCH to notes, rating and measurements of distinct existing groups. Reject empty, repeated or unknown group edits. Preserve the original PATCH behavior when a field is absent. Roll back earlier group updates if any later group fails.

### 3. Separate the timeline from detail loading

Expose `active_tastings(user)` in `queries.py` as a composable owner queryset. Keep joins and prefetches specific to each read. Load tea type, pinned wheel and group picks for detail. Keep locking under the caller's transaction.

Build timeline choices from all active tastings for the owner before applying filters. Resolve filter labels deterministically across saved versions. Resolve each card's colors from its own pinned version. Preserve distinct IDs and first-pick ordering across groups. Use the wheel helpers. Keep full wheels and card-only fields out of unrelated representations.

Retain case-insensitive name and producer matches, type, exact rating, aroma membership and inclusive local dates. Use the next local midnight for the exclusive upper bound. Preserve UTC default, invalid zone errors, descending start time and ID, page size 20 and filtered total. Keep query counts independent of the number of cards.

### 4. Release the consumers together

Move `test_tastings.py` and the timeline cases in `test_history.py` into feature tests. Move the purge race into `tastings/trash/tests/` without changing the trash endpoint. Update the old sharing and trash imports to the new query and serializers. Pass the authenticated user explicitly. Remove the old module in that commit.

## Risks / Trade-offs

- Early validation can turn a replay into an error. Test archived teas, changed content and concurrent saves.
- Historical names can leak across users or versions. Test two users and two versions of the same leaf.
- Serializer changes can expose private fields. Compare the public allowlist before releasing the branch.

## Migration Plan

Integrate validators, queries and services before switching endpoints. Merge the read and write paths with both consumers. Revert the combined change if replay, query counts or public output differ.
