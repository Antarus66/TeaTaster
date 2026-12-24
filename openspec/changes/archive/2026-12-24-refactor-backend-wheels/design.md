# Design

## Context

The [catalog (original `tea/catalog.py`)](../../../../backend/tea/features/wheels) reads files relative to itself. [Django Admin](../../../../backend/tea/admin.py) checks a revision before publishing. The [seed command](../../../../backend/tea/management/commands/seed_wheel.py) runs two initialization steps. Moving one import alone can break startup or publication.

## Goals / Non-Goals

**Goals**

Make wheels the owner of publication, seeding, snapshot traversal and reads. Supply a stable read interface for tastings.

**Non-goals**

Keep all seed bytes, color values, translation keys, wheel revisions, ordering and public responses. Do not edit the frontend renderer.

## Decisions

### 1. Keep publication atomic

Use these files under `backend/tea/features/wheels/`.

| File | Ownership |
| --- | --- |
| `services.py` | Lock the head. Check the expected revision and node. Reorder siblings. Publish the snapshot. Advance the head. |
| `snapshots.py` | Build snapshot values from ordered rows. Read pinned trees without querying live nodes. |
| `seeding.py` | Load original and print data from `tea/seed/`. Keep both initialization steps idempotent. |
| `admin.py` | Keep form revision validation, category parent choices, immutable kind, edit handling and deletion restrictions. |
| `views.py`, `serializers.py`, `urls.py` | Keep anonymous current and historical GET operations, example, error responses and cache policy. |

Retain atomic boundaries around initialization, publication and print expansion. Lock head row 1 before comparing its current version ID. Preserve stale editor errors and rollback on failure. Preserve tree ordering by position and ID, retired branch exclusion, ring labels and the white root. Never rebuild a historical version from current catalog data.

Resolve seed assets from the app package or app path. Preserve the existing package location inside the built container. Check both the base image and development mount. Leave `seed_wheel` at its original management path.

### 2. Supply two tested snapshot readers

Use `iter_leaf_eligibility(root)` for pairs of UUID strings and outer-ring eligibility. Preserve eligibility propagation through nested categories. Use `iter_colored_leaves(root)` for ID, English label, Ukrainian label and resolved color. Apply leaf color first, then the nearest colored ancestor, then white.

Check parity against `tea/tastings.py` before the tasting change removes the original helpers. Use original, print and synthetic nested trees. Keep the helpers independent of HTTP and private records.

### 3. Update each consumer with its provider

Move catalog admin and form registration together. Let `tea/admin.py` import the feature registration once. Keep the other registrations there for final integration. Update `tea/management/commands/seed_wheel.py`, `tea/tests/fixtures.py`, `tea/tests/test_private_api.py`, `tea/test_tastings.py`, `tea/test_history.py` and `testing/deployment/application.py`. Limit edits outside wheels to catalog consumers and necessary style fixes.

Move `test_catalog.py` under the feature. Retarget the failure patch where the publication service looks up the snapshot writer. Prove that the injected failure actually occurs. Keep the new public wheel serializer stable for tasting consumers.

## Risks / Trade-offs

- Moving a patch without checking rollback can hide partial writes. Compare the node, version count and head after failure.
- Initializing from the wrong path can pass on a developer machine. Run the command in a fresh container.
- Admin publication changes the live catalog. Isolate that browser test from other journeys.

## Migration Plan

Merge the feature, admin imports, command, fixtures and tests together. Remove both original modules after consumer checks. Revert the unit on any identity or snapshot discrepancy. Never overwrite historical versions to recover.
