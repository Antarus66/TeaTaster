# Runtime compatibility

Use the [backend command](README.md) at the repository root.
Start Docker with support for Linux containers. Keep PostgreSQL and the API on the private Compose network.
No provider credentials or existing database are necessary.

## Isolation

The command uses only `compose.yaml`. Each run allocates a unique `tea_verify_` project with a new volume.
It reads no local environment file. A new random password protects the disposable database.
A fixed test key supports cross-revision checks of synthetic cookies.
The command builds the current backend image. It starts only PostgreSQL and temporary API jobs.
It publishes no ports. It removes the project, database volume and local API image after success or failure.

Review the reported stage on failure. Start Docker if the build cannot run.
Check the PostgreSQL image and free disk space if the database cannot start.
Use an isolated stack to reproduce Django errors. Keep raw logs and private paths outside reports.
If cleanup fails, check the exact project name with `docker compose ls -a`.
Confirm the project belongs to this run. Remove only that project with the following command.
Replace `PROJECT` with its unique name.

```sh
docker compose --env-file /dev/null -p PROJECT -f compose.yaml down --volumes --rmi local
```

## Comparisons

1. Compare the nine migration names and file digests. Apply them to an empty database.
   Check the ledger and the historical import of `tea.models.share_token`.
2. Run `seed_wheel` twice. Compare every generated ID and published version between runs.
   Compare the stable seed names, tea types, revisions and snapshot digest with the original application.
   Use seed names in place of random node IDs only for this cross-installation digest.
3. Run Django system checks. Run `makemigrations --check --dry-run --noinput`.
4. Run [mixed discovery and independent active checks](README.md#active-and-historical-verification).
   The production process has no archived routes.
   The result collector records each test when it starts.
   Reject failures, skips, missing tests, duplicate IDs and count discrepancies.
   Accept additional passing tests. Review the assertions when a test moves.
5. Export OpenAPI JSON with `spectacular --validate --fail-on-warn --format openapi-json`.
   Compare the entire document. Ignore mapping order and whitespace only.
   The report uses a sorted path index to avoid printing private URLs.
6. Treat a failed cleanup or an incomplete stage as a failed verification.

For each test move, add a JSON object in `testing/backend/test_moves/<change-id>.json`.
Map the original full test ID directly to the new full ID.
Keep each original ID in one file. Use a distinct target for each move.
Do not update the original test inventory.

## Original evidence

The immutable source is `4e258406b4abc115227e2259398ab947a5edc74b`.
The integrator can reproduce evidence without changing the reference.
Use a checkout with this commit available to Git. Run the following commands at the repository root.

```sh
PYTHONPATH=testing/backend python3 - <<'PY'
import tempfile
from pathlib import Path

import compatibility

root = Path.cwd()
(root / "test-results").mkdir(exist_ok=True)
destination = Path(tempfile.mkdtemp(dir=root / "test-results"))
for stage in compatibility.capture(root, destination):
    print(stage)
print(destination)
PY
```

Inspect all nine outcomes. Compare the two files with the reviewed reference.
The runtime file records the versions from the original run.
Keep any proposed contract change separate from verification.

## HTTP behavior

Keep Git history for the original and protected releases. The HTTP stage
exports both revisions with `git archive` and runs the same probe in two
independent disposable projects. A third project verifies the active route
inventory, reverse names, wheel results and method behavior. Each job uses
the original seed command.
The test process fixes time, random inputs and Python hash order. These settings apply only to synthetic test data.

Compare the resolved routes, selected reverse names and successful methods against the original schema.
Compare each status, body, header and cookie. Include errors, HEAD, OPTIONS, sharing and authentication.
Compare the stored rows after the requests. Keep transcripts in memory. Record only the difference location.
A missing comparison blocks acceptance. Never save cookies or public links in a report.

Review the original assertions for each test move. Run the command before and after the merge.
Report obsolete allowances to the integrator. Only the integrator removes them.

## Register tests

Run the two real suites. Use verbose unittest discovery from the root as
described in README.md and inspect the started Django IDs from
`compatibility.test_inventory(stack, mixed=True)` on a fresh stack. Compare ID sets, outcomes
and the assertions in the diff. The Django runner uses the same result
collector as unittest. Only dotted IDs and counts appear in failure reports.

Preserve the 38 original tests and their maps. Add each new passing ID to
the sorted list in `required_tests.json` after reviewing the assertions.
For Django include the part starting with `tea.`. For the harness start with
the test module name. Exclude original IDs and their mapped locations.
Review the additive diff, run `shasum -a 256 testing/backend/required_tests.json`
and pin the result as DIGEST in inventory.py. Verification reads the list
without updating it. Extra passing tests run immediately and need registration
before acceptance.

For a move, keep the old ID in the list. Add a JSON object mapping that
ID to the new ID under `supplemental_moves/django/` or
`supplemental_moves/harness/` in this directory. Use one unique destination
per source. Check the original assertions, run the complete suite and verify
only the destination runs. The original 38 retain their separate test_moves
directory. See test_inventory.py for a working relocation and failure controls.

## Czech additions

Keep the original nine files and original capture. The candidate adds
0010_czech_labels and 0011_wheel_translations. CatalogNode.cs may be null
during upgrade. New seed versions contain all names and need zero mapping
rows. Older versions can have one immutable WheelTranslation per missing
language. The wheel_translations command retains wheel_czech as an alias.
The new seed resource
has its own digest. The HTTP comparison builds expected seed rows from the
original UUIDs, checks source identity and all labels, and accounts for the
resulting byte lengths. The only schema changes are optional cs on Choice
and CardChoice and Čaj in the two published wheel examples. Public and private
roots remain JSON objects. No routes, permissions, writes or errors change.

## Guarded v1

Keep the original probe and its 181 requests. Run the same synthetic identity
sequence and independent UUID stream in both jobs. The protected adapter
supplies a current legacy revision on cases 034–035, a stale one on 037
and the actual trash proof on 163. Isolate the extra HEAD token draw. Preserve
all other assertions including original invalid inputs, response bytes, routes,
database content and cookies. Compare the Czech projection first.

| Original cases | Reviewed change |
| --- | --- |
| 000–003, 005–007, 043–049, 057–077, 167, 170 | Four reads advertise HEAD. Each HEAD has the GET length, status and cookies. Keep redirects unchanged. |
| 012, 023 | Add the owner detail Location and reverse names at route slots 103 and 105. |
| 015–017, 028–041, 092–098, 107–120, 164–165 | Advertise actual parser media only on responses allowing PATCH. |
| 032–041, 114–120 | A single grant renderer changes Vary and OPTIONS. Recalculate each quoted tag from the rendered body, revision and representation version. |
| 158 and final database | One trash occurrence gains its seeded UUID. The purged receipt retains just the owner, original numeric result, draft and fingerprint plus its primary key. |

The guarded request adapter and [expectations](v1_contract.py) are independent.
The reviewed [schema edits](v1_schema_delta.json) pair exact paths with values.
A null removes the named old key. The only removals are Summary (replaced by
TrashEntry), the two unconstrained keys of the previous purge error and
form media for submission, consent and purge (OPTIONS 101, 115 and 150).
These three require JSON and reject form data with 415.
Review the specific response, header, media and constraint before changing
the digest. A new endpoint, changed response or weakened constraint must fail.
Keep test IDs and the original reference hashes intact.

## Versioned operations

Before enabling a new version, enumerate the supported operation and route
sets independently in v2_contract.py. Keep v1 in the historical comparison.
A missing old case, extra version or changed error representation fails even
when an operation count is unchanged. Check HEAD and OPTIONS as protocol
behavior separately from the OpenAPI JSON response body inventory.

For the first two v2 operations run VersionedWheelTests against current and
historical publications, compare bytes with v1 and require a distinct 404 and
406 problem contract. A route without an inventoried operation or a changed
problem media type fails independently. Production ingress tests use a
disposable upstream before exercising the real stack. No artificial write
route belongs in a serving application.

## Resource comparison

The independent contract in `resource_contract.py` adds 18 product methods
to the two wheel reads. Verify the supported operations as sets, then each
status, representation, target header, input and permission. The original
v1 data remains the reference. The guarded probe additionally inspects
OPTIONS and PUT for each named v2 route on the same isolated installation.
The gateway exercises all 20 v2 operations using real Django sessions.

Use PostgreSQL transactions in separate connections to check contention.
The competing writer must wait for the first, then see its committed
version or proceed after rollback. In particular a repeated state transition
preserves the current occurrence, a real move invalidates both detail and
state proof and a permanent deletion preserves only its receipt.
