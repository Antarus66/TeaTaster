# Design

## Context

The [harness](../2026-12-24-establish-backend-architecture/design.md) defines the destination. Its implementation and reference must exist first. The current [route table](../../../../backend/config/urls.py) imports all features. The [browser fixture](../../../../testing/mock_wsgi.py) and [deployment fixture](../../../../testing/deployment/application.py) import test modules.

## Goals / Non-Goals

**Goals**

Make each downstream change runnable against the same starting revision. Retain all original test assertions and the application label `tea`.

**Non-goals**

Keep the ten model definitions and nine migrations intact. Leave feature workflows and production controls in place.

## Decisions

### 1. Record the reference before touching Python

Use the passing harness revision on the dedicated backend branch. Match runtime inputs to the original `4e25840` reference. Stop if the original backend contracts differ. Resolve any source drift before a move. Run the default command and capture the strict findings. Keep the original API, migration and test references immutable.

Record routes and reverse names outside the schema, including admin, callbacks and documentation. Capture status, headers and representative success and error bodies in deterministic tests. Use synthetic data. Compare unpredictable values by relationships, never by printing bearer values.

Build the [contract checks](../2026-12-24-refactor-backend-by-feature/design.md#backend-contract-freeze) under `testing/backend/` before moving application code. Reuse the harness comparison and isolated stack. Use a fixed set of synthetic requests and copies of the same starting data. Keep reference inputs separate from candidate output. Rebuild the original from an isolated Git export. Check the original revision and reference digests before comparison. Include existing clients with no request changes. Prove that a changed error, extra field or changed cookie fails even with an unchanged schema.

### 2. Split the changes that would otherwise collide

All paths in this table start at `backend/` unless stated otherwise. Prepare these paths before parallel work.

| Source | Destination and transition |
| --- | --- |
| `config/urls.py` | Keep admin, readiness and development docs here. Extract the pending migration check into `config/health.py`. Use `config/views.py` for HTTP and `config/serializers.py` for the readiness response. Preserve `config/probe.py` as the loopback client. |
| Application routes | Include `tea.urls` once. Delegate full application paths to the six feature URL modules. Include `accounts/` callbacks outside the API prefix. Preserve names, trailing slashes, order and converters. |
| `tea/identity.py` | Move `owned` into `tea/common/permissions.py` as `filter_by_owner(user, queryset, field="owner")`. Return an empty queryset for anonymous users. Update the tests and all callers in teas, tastings and trash. |
| `tea/pages.py` | Move cursor processing to `common/pagination.py`. Put page representations and the invalid cursor schema in `common/serializers.py`. Update teas and trash together. |
| `tea/teas.py` | Move `Strict` into `common/serializers.py` as `StrictFieldsMixin`. Update teas, tastings and sharing. Extract `TeaFields` into `features/collection/serializers.py` as `TeaSerializer`. |
| `tea/wheels.py` | Extract `Wheel` into `features/wheels/serializers.py` as `WheelSerializer`. Point the remaining wheel view and tasting response to that class. |
| `tea/tastings.py` | Use both new serializer paths directly. Keep request validation, transaction order and timeline behavior intact. |

Create URL modules for accounts, collection, wheels, tastings, nested trash and sharing. Each initially calls the original handlers for its feature. The owner switches the imports when moving those handlers. Route trash and sharing separately from core tastings. No new public namespace or compatibility endpoint is necessary.

Use Python packages with explicit imports. Preserve drf-spectacular component names, split request types, examples, operation IDs and authentication. Pin the original schema names when class names change. Compare the entire generated contract.

### 3. Preserve shared behavior

Keep cursor signatures compatible with `tea.list.v1.{scope}.{user_id}`. Preserve the active, archived and trash scopes. Retain keyset ordering and the primary key tie-breaker in the same direction. Return at most 100 records with `results` and nullable `next`. Reject repeated, invalid, foreign, stale and mismatched cursors with 400. Keep the timeline on its separate 20-item page contract.

Keep unknown and read-only input rejection, including nested input. Check the existing tea year range and nullable value. Keep name and type requirements. Preserve the published wheel fields. Do not generalize private serializers for anonymous use.

### 4. Separate test fixtures from discovery

Replace `tea/tests.py` and introduce `tea/tests/__init__.py` in the same commit. Put provider settings, the mock profile, tasting payload and shared URL in `tea/tests/fixtures.py`. Keep fixtures free of import-time database access. Move social, session and access tests to `features/accounts/tests/`. Move admin presentation and private API tests into `tea/tests/`.

Update `test_tastings.py`, `test_history.py`, `test_sharing.py`, `testing/mock_wsgi.py` and `testing/deployment/application.py` together. Keep the mock entry point exclusive to the disposable browser stack. The wheels owner later updates the catalog imports.

Retain the original 38 test identities in the reference. The preparation map covers five tests from `tests.py` and three from `test_private_api.py`. Reuse an existing relocation check if available. Otherwise add a narrowly scoped comparison under `testing/backend/`. Use one mapping file per change ID in `testing/backend/test_moves/`. Map each original ID to its new discovered ID. Reject collisions, missing targets and skipped replacements. Require a review of the original assertions. Treat new tests separately. Keep the same IDs after each initial move where possible.

## Risks / Trade-offs

- A global route edit can invalidate all workers. Freeze route ownership before the split.
- A file or package with the same import name can hide tests. Check discovery from an empty Python process.
- Aggregate test counts can hide a lost assertion. Use the relocation check and inspect the assertion diff.

## Migration Plan

Merge the shared tests and infrastructure before handing each package to its owner. Run the [merge checks](../2026-12-24-refactor-backend-by-feature/design.md) on the combined revision. Start the three feature branches only after those checks pass. Revert the affected commits together if consumers fail.
