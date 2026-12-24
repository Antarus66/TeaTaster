# Backend results

Candidate `d1d9487db1b1863a473c152e2708b994e1e17c5d`.
Original `4e258406b4abc115227e2259398ab947a5edc74b`.
All comparisons below passed. Use the [setup guide](../../../../testing/backend/README.md).

## Repeat the checks

Run these commands from the repository root with Python 3.12 and Docker Compose.

```sh
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
python3 testing/backend/upgrade.py
git diff --exit-code 4e25840 d1d9487 -- frontend backend/tea/migrations
```

Both verification commands ran from the same clean checkout. Their 16 stage reports matched.
All four reference files had the same digests before and after the runs.
The schema, runtime and scenario references still have the original digests.
The staged reduction in legacy findings went from 212 to zero.
The independent strict run before the last removal reported 80 obsolete findings and no violations.
Both command modes reject a restored entry, including an entry without corresponding source.

| Check | Result |
| --- | --- |
| Source | Ruff 0.14.10 checked 135 Python files. Formatting, lint and the dependency graph passed. |
| Harness | 47 unit tests passed. Negative cases include missing tools, partial stages, missing test IDs, drift, cycles and restored allowances. |
| Django | 102 PostgreSQL tests passed with no skips, failures, duplicate IDs or missing tests. |
| Original tests | All 38 test IDs have one [relocation](../../../../testing/backend/test_moves). The 219 original assertion calls remain present. |
| Fresh data | All nine tea migrations replayed. The dry run found no changes. Both seed runs kept 170 stable node IDs. |
| HTTP | 180 requests, 112 route records, six reverse lookups and ten model snapshots matched. |
| Schema | All 23 operations in the [contract table](design.md#backend-contract-freeze) matched. The comparison covered the full parsed document. |

## Data and administration

The upgrade check created accounts, teas, archived data, pinned wheels, drafts, saved tastings, trash and grants with both consent states.
It copied a populated PostgreSQL database from the original application into an empty candidate project.
The candidate read it without running migrations. The old session, signed cursor, replay receipt, public links and restored tasting still worked.
A revoked link stayed unavailable. The comparison included field serialization, constraints, indexes, tables, deletion behavior, ordering and labels.
The [discovery tests](../../../../backend/tea/tests/test_registration.py) check the actual migration 0007 callable by identity.

The candidate corrected a rating and added a tea. The original code read another copy after these writes.
All model rows and responses matched. The counts matched the [pre-move run](verification.md#before-the-model-move).
Fresh installations also matched in registration order, 84 permission rows and 21 content types.
The admin checks covered all four staff and superuser flag combinations. The seven registered models kept their order.
An administrator added a type and edited a tea. The owner remained unchanged. Add and delete stayed unavailable for teas.
Tastings, groups, picks and versions remained read-only. Catalog tests covered publication and rollback.

## Request behavior

The [HTTP probe](../../../../testing/backend/http_probe.py) used the same synthetic clock and data in the original and candidate projects.
The comparison included status, cookies, headers, raw bodies, slash redirects, HEAD, OPTIONS, callbacks, CSRF, invalid input and foreign owners.
The [OpenAPI references](../../../../testing/backend/reference) also check security, examples, field names and status codes.
The API documentation journey checks both readers through the gateway.

Additional comparisons used the same transcript mechanism. The request sets overlap.

- Compare 54 requests for drafts, invalid measurements, duplicate keys, inline tea, retries, corrections and history.
  JSON `true` still parses as the UUID with integer value 1. Its fingerprint remains distinct from JSON `1`.
  Unfiltered, filtered and empty timeline pages used five, five and four queries respectively with both one and two records.
- Compare 140 lifecycle requests and a separate set of 95 requests. Include a missing or stale revision, invalid consent, and no-op withdrawal.
  Check repeated consent, repeated trash, restoration, an old link, unknown IDs, 100 duplicates, 101 IDs and the signed integer boundary.
  The original accepted extra keys on the purge envelope. The candidate kept that behavior.
- Repeat the tasting, wheel, sharing and private API suites together. All 65 tests passed.
  The race tests use separate PostgreSQL connections. They cover publication, repeated save, competing link issue, trash against issue and restore against purge.
  Injected failures rolled back nested saves, metadata corrections, catalog publication and revocation.

## Source and configuration review

The inventory covered 142 tracked backend paths. The reviewer checked each area in [design section 4](design.md#4-audit-the-entire-backend).

- `config/` owns settings, roles, ingress, cache, logging, readiness, schema and server entry points.
  Compare development settings with debug on and off, then production API and migration settings with synthetic credentials.
  Normalize checkout paths and generated test keys. Of 32 development and 38 production settings, only the configured social adapter path moved.
  Middleware order, provider settings, request rules and database roles matched.
- Import ASGI and WSGI in fresh processes. Load all 69 non-test application modules and packages, command discovery,
  the provider adapter, deployment fixture imports and the historical token default. All imports passed.
  Search executable code for retired module paths, patches and settings. The isolated boundary fixtures intentionally contain invalid examples.
- `tea/` contains only discovery, app setup, site, route composition and the documented directories.
  Each feature owns its models and tests. The tasting serializer package separates requests, corrections, detail and history.
  Collection uses owner-scoped generic views. Complex reads load related data in queries. Services own multi-row writes.
  Review the anonymous serializer allowlist, revision checks, delayed consent parsing and cache policy together.
  Common code serves multiple callers and imports no feature.
- The API guide, dependency pins, Dockerfile, build exclusions, admin template, seed assets and `manage.py` remained byte-identical.
  The seed command calls the feature implementation. The mock and deployment fixtures use the new imports.
  See [compatibility exceptions](../../../../testing/backend/README.md#compatibility-exceptions) for the narrow style directives.

An early local Ruff invocation selected migration files through automatic configuration discovery.
The integrator restored those bytes from Git before committing and corrected both configuration paths.
The regression fixture checks both working directories. An initial dynamic import in a new discovery test failed the boundary check.
The test now uses Django's migration loader. No historical migration or expected result changed.
