# Backend verification

Run the following commands at the repository root. Use Python 3.12 and Docker Compose v2 with a running engine.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r testing/backend/requirements-dev.txt
PYTHONPATH=testing/backend python3 -m unittest discover -s testing/backend/tests
python3 testing/backend/verify.py
python3 testing/backend/verify.py --strict
```

The default command rejects all findings. The explicit `--strict` form has the same effect.
Keep `legacy.json` empty of findings. The command rejects a restored entry, including an obsolete one.
Both modes require every stage to run. Neither mode updates the reference.

Run `python3 testing/backend/upgrade.py` for the populated upgrade and
read-only rollback. This also starts separate disposable databases at
`0015_identity_premium_styles` and `0016_terms_receipt`, verifies identity
and access preservation, and checks consent and removal history through
the empty `0017_merge_styles_and_terms` merge migration and the
`0018_wheel_catalog` data migration. Migration `0019_wheel_availability`
adds an initially empty list of hidden choices. Migration
`0020_termsnoticedismissal` starts with no dismissed notices and preserves receipts. Migration `0020_shino` publishes Shino without changing the default.
Migration `0021_merge_shino_terms` joins both histories. Migration
`0022_merge_shino_mountains` joins that branch with `0021_cloudy_mountains`
and preserves both style choices. Migration `0024_merge_citrus_mountains`
joins that history with `0023_citrus_shino` and retains all six free styles.
Migration `0025_picker_order` adds an empty order preference and keeps the existing publication IDs.
The upgrade probe checks both paths to the new leaf and the rollback boundary. Keep the upgraded database for
read-only code rollback. Reversing the catalog migration would discard
wheel membership and artwork information and is deliberately blocked.

## Minimalist publications

Run `python manage.py seed_wheel` in the API container after migrations.
This preserves the original 144-aroma publication. For a stock catalog it
publishes Flowing hues once, through the same command on a fresh install or
an existing database. It leaves local publications and unfinished edits
intact. A skip message means that an administrator must review those edits.
Do not reset or overwrite them to force this update.

To roll back the standard wheel, run
`python manage.py seed_wheel --restore-minimalist-v1` in the API container
with readers for both artworks still installed. This checks both published
and editable trees and refuses to replace intervening edits. It restores
the original Minimalist pointer and its editable family links under the
catalog lock. It preserves the default selection, hidden choices, both
publications and their shared aromas. A later ordinary seed respects this
rollback. Check both pinned reads, the current offer if visible, and one
saved result on each edition. No database downgrade is required.

The [upgrade probe](upgrade_probe.py) saves a tasting with Lychee on the
original Minimalist, keeps a pending draft and issues a share grant. After
two seeds it compares the owner's history, detail, public result and grant,
replays the original request and submits the draft. It verifies the new
publication rejects Lychee. It saves a new tasting and checks that both
versions survive the pointer rollback. [The HTTP and seed checks](wheel_contract.py)
independently reconstruct the subgroup order, colors, trilingual labels
and UUID reuse from the two reviewed fixtures. The legacy baseline and
migration digests remain in place.

## Cloudy Mountains

Install revision 4 readers in the API and browser together before advertising
this wheel. Apply all migrations through `0025_picker_order`.
A clean seed publishes Glazed Cup before Shino. On a populated installation,
migration `0020_shino` can publish Shino first. Use the actual publication
IDs returned by the catalog. Both paths offer Shino, Cloudy Mountains and
Citrus in that order. Existing pins stay unchanged when Citrus was installed
before Cloudy Mountains.
Run `python manage.py seed_wheel` after migration to create the separate
free publication from verified Glazed Cup memberships. A conflict message
requires review of local edits. Existing publications, hidden choices,
memberships and the current default survive subsequent runs.

For rollback, an active staff superuser can select another enabled free
default at `/admin/tea/wheel/availability/` and disable Cloudy Mountains
there. Keep the compatible readers, migration, relations and publications.
Check a pinned draft, owner detail and public grant after disabling. To
offer the latest publication again, use the same administration page.

## Citrus publication

Migration `0022_citrus` adds Citrus to the editor. Migration
`0023_citrus_shino` preserves both choices when joining the two histories.
After publication, the guard on the final join stops a downgrade before either
history is removed. An untouched catalog can still roll back to the
`0018_wheel_catalog` boundary.

Run `seed_wheel` after migration. The first publication offers Citrus
at revision 5 as a free choice. It preserves the current default, other
offers and premium previews. The picker follows its existing feature flag.
An administrator can hide Citrus through the availability control. Running
the command again preserves that decision and the same publication.

The first publication uses `backend/tea/seed/citrus.json`. Its group keys
belong to Citrus and its 136 aroma keys resolve to existing catalog UUIDs.
The compatibility check derives a second, independent expected tree from
the two reviewed Glazed Cup fixtures. It compares all labels, order, colors
and relationships. If a key is already taken, a translation is missing,
or a required aroma is unavailable, inspect the catalog and approved fixture
before retrying. Keep historical versions and administrator edits intact.

To withdraw a previously enabled wheel, choose another enabled free default
if necessary, then hide Citrus. Retain the reader, memberships and published
versions for saved tastings and drafts. The populated upgrade exercise checks
both original migration branches, the hidden offer, exact older reads and
a read-only code rollback.

## Active and historical verification

Both commands need local Git history for the original
`4e258406b4abc115227e2259398ab947a5edc74b` and protected dual-version
`5bfebf322192629e5f1f7eea5fdb62735a4b1a11` commits. Fetch full history
in CI. A missing commit blocks the run. The verifier extracts temporary
copies under `test-results/` and removes them after use.

### Active application

Use the current source for the production URL configuration, middleware,
schema export, migrations and HTTP discovery. Compare every route, including
admin, provider callbacks and DEBUG readers, with the protected release
after subtracting only the 15 retired product paths. Check the v2 wheels,
OPTIONS, method denials and privacy against the protected release. Compare
OpenAPI against the reviewed schema after removal of the 22 product methods
and nine unused components. Keep all 20 v2 operations and `/api/v1/ready/`.

Repeat retirement, media, navigation, provider and callback tests in a
separate process with no historical adapters mounted. For a focused check
inside the current development API, run the following command.

```sh
python manage.py test tea.tests.test_retirement
```

The removal checks exercise every retired resource with and without a final
slash. GET, HEAD, OPTIONS, POST, PUT, PATCH and DELETE must return a private
404 with no redirect or mutation. Check legacy grant proof both alone and
alongside a valid If-Match header.

### Historical compatibility

The HTTP stage runs the original 181 requests on the original and protected
dual-version releases. It compares the controller behavior, headers, cookies,
stored data and reviewed schema changes. The independent production check
runs against a third application.

Use `verify.py` for full Django discovery. A bare `manage.py test` lacks the
historical adapters required by the mixed-version tests. Only the mixed test
job mounts [history](history/) and the [selected protected adapters](retirement.py)
read-only. Its temporary URL configuration appends v1 product routes after
the current routes. All v2 requests use the current views and middleware.
The archived imports bind to current database models. This permits testing
both writers against the same rows, including contention and rollback.
The removal tests explicitly restore the production configuration in this
job and run again without those mounts. The identity inventory requires
all 262 existing tests and the added retirement tests. Skips, failures,
missing tests and duplicate IDs fail verification.

## Interfaces

Use absolute pathlib paths for the repository root and reference directory.
Import `Finding`, `Stage` and `fingerprint` from `contracts`. Return a list of stages.
Test each interface with local fixtures. Use the same contract tests in every worktree.

| Owner | Interface | Stage names |
| --- | --- | --- |
| Style | `style.check(root)` | lint, format |
| Boundaries | `boundaries.check(root)` | boundaries |
| [Design rules](principles.md) | `principles.check(root)` | principles |
| HTTP | `http_contract.check(root, reference)` | http |
| Compatibility | `compatibility.check(root, reference)` | build, database, migrations, seed, system, drift, tests, schema, cleanup |
| Integrator | `verify.py`, contract tests and reference files | harness, reference, scenarios and combined report |
| Architecture | [System design](../../openspec/architecture.md) | Manual review |
| Instructions | Agent files and OpenSpec configuration | Manual review |

Use `Stage(name, outcome, diagnostics=(), findings=())`. Supply tuples for messages and findings.
Use `pass`, `fail` or `blocked`. Explain each failure or missing prerequisite.
Report source violations as failures with findings only. Use diagnostics for tool failures.
Use `Finding(path, rule, correction, identity, line=None)`. Use a relative POSIX file path.
Use the fingerprint of the exact source line or offending syntax. Use file bytes for formatting.
Use the source line number when available. It does not affect the identity.

## Reference format

Use UTF-8 JSON files in `reference/`. Keep the original application revision
`4e258406b4abc115227e2259398ab947a5edc74b`. Store the parsed API in `schema.json`.
Record the migration files, seed identifiers, test IDs, versions and commands in `runtime.json`.
Index the original specification scenarios in `scenarios.json`. Preserve the revision and tool versions in `legacy.json`.
Keep raw logs, credentials and private URLs outside version control.

## Results and recovery

- Read the [style](style.md), [boundary](boundaries.md) and [runtime](compatibility.md) procedures.
- A PASS result covers the named stage. Read the location and correction for each source finding.
- A FAIL result indicates a violation or failed command. A BLOCKED result indicates an incomplete check.
  Check the reported prerequisite. Repeat the failing command in isolation. Repeat the full command after a fix.
- The scenario index uses capability, requirement and scenario as the key.
  A passing inventory check proves that the original headings remain present.
  Record the test or manual steps, revision, result and gap for each scenario.
  Treat absent execution evidence as unverified. Keep later additions and harness scenarios separate.

## Review and maintenance

Follow the [manual review](../../openspec/architecture.md#review-a-change) for behavior that static checks cannot prove.
Follow the [verification requirements](../../openspec/specs/backend-architecture-verification/spec.md).
Compare the [HTTP contract](http_contract.py) with the original code. Check documentation and non-schema paths too.
Record each exception with its owner, scope, reason, evidence and removal condition.
Never add an exemption to pass a check.

Use the original Git commit for independent reference checks. Compare the observed files in a temporary directory.
Keep the original reference files and digests intact during the refactor.
A future intentional contract change requires a separate specification and explicit review of the reference diff.
Never accept a new snapshot solely because the current implementation produced it.


## Populated installations

Run `python3 testing/backend/upgrade.py` from the repository root.
Use the same prerequisites as the main command.
The check creates synthetic data with the original code and copies it into an isolated PostgreSQL project.
It checks model metadata, permissions, migration records, signed state and saved results.
The current application rejects old writes and the old signed cursor, then
retrieves the equivalent page with a v2 cursor. It corrects a tasting with
If-Match, creates a tea and purges a confirmed entry. A third project checks
the result with the original code under database-enforced read-only access.
This historical comparison is separate from the protected recovery release.
Each project removes its own volume. Keep the source revision available in local Git.

## Compatibility exceptions

The backend maintainer owns these narrow directives. Review each one with the associated tests.
Do not widen them to a file or a directory.

| Location | Reason and evidence | Removal condition |
| --- | --- | --- |
| `tea/features/wheels/models.py` DJ001 | Seeded nodes need unique keys. Many custom nodes need SQL NULL. Registration tests insert two custom nodes. Migration checks preserve the field. | Remove if Ruff recognizes this case or a separately approved data change replaces the field. |
| `config/deployment.py` N818 | The original exception type identifies invalid settings in preflight and startup diagnostics. Deployment tests check invalid inputs. | Remove after explicit review of a diagnostic name change. |
| `config/production.py` E402 | Check the host and job credentials before loading shared settings. Test both production jobs in the release rehearsal. | Remove if startup can keep the validation order with top-level imports. |
| `tea/models.py` import groups | Preserve the registration order and fresh permission IDs. See `test_registration.py` and the populated check. | Remove if import sorting preserves the original discovery order. |

## Design review

Use the [architecture questions](../../openspec/architecture.md#backend-design-review)
for each affected area. The source interface `principles.check(root)` returns one
`principles` stage using the same Stage and Finding contracts as boundaries.
Run both command modes. A failed example on the original code demonstrates
detection. Keep its nonzero exit until the correction passes. Never integrate
a failed, incomplete or unreviewed result.

Record revision, area, principle, finding ID, owner, path and symbol, caller,
access rule, lock and transaction scope, reproduction, result, correction and
retest. Record a reason for a no-change decision. Record the scope, reason,
evidence and removal condition for any exception with its owner.
Include skips and missing evidence explicitly. A clean command still needs
the seven answers and scenario evidence before acceptance.

| Review example | Contract to check | Evidence and disposition |
| --- | --- | --- |
| Simplicity, tasting owner, rating PATCH | The view locks the active tasting for its owner through validation, update and output. | Count SELECTs at 1, 5 and 20 groups. Reject growth and compare with a fresh owner read. |
| Interface segregation, sharing owner, consent PATCH | With the active tasting locked, reject stale revisions before reading consent. | Exercise malformed stale data. Require 409, no parser call and unchanged grant on rollback. Keep deferred parsing. |

For a new rule, include passing and failing examples. Resolve every confirmed
finding and preserve all previous tests, references and expectations.

### Versioned comparison

Keep the original v1 reference, Czech extension and reviewed v1 corrections.
Review the independent v2 inventory in `v2_contract.py` before changing routes.
The first two entries compare current and pinned GET with the same published
data on v1, plus HEAD length and empty body, OPTIONS, Allow and an impossible
Accept. `v2_schema.json` pins the exact additions. Check paths, operation IDs,
components and problem media before updating its digest. Missing legacy
operations, extra versions and unrelated changes fail closed. Keep protocol
fixture results separate from exercised production routes.

## Tasting style access

The `tasting_styles` release flag controls picker visibility. When it is off,
the picker stays hidden for every account, even with a grant.

Active staff superusers can switch published free wheels and premium
samples on or off at `/admin/tea/wheel/availability/`. The current catalog
filters its alternatives and sample keys. Check both direct GET and POST
access, CSRF, default protection, publication and competing updates in
`tea/features/wheels/tests/test_availability.py`.

With both `tasting_styles` and `premium_wheels` enabled, a member with a
`premium_styles` grant can apply an enabled premium drawing while tasting.
Other users with picker access see the sample viewer. The live drawing
does not change the saved edition. Private reviews retain their
published artwork even after a grant is revoked. For compatibility tests,
a trusted operator can set the historical grant flag for an existing
identity. Confirm the account's exact UUID
(the authenticated session's user ID). From the repository root, substitute
that UUID for ID in either command.

```sh
docker compose exec api python manage.py tasting_styles grant ID
docker compose exec api python manage.py tasting_styles revoke ID
```

The operation is idempotent and takes effect at the next successful session
read. GET /api/v2/session/ includes the required boolean `user.premium_styles`
inside the account in both representations. Guests still have a null user.
Roles confer no grant. No operator endpoint, purchase or provider change is
involved. Use the API and client together after migration 0018.
For rollback keep the additive column and its database default, restore the
compatible application pair, and verify the account and its saved results.
