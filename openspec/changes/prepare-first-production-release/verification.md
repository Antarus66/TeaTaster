# First production release verification

## Local baseline on 29 December 2026

Started from a clean clone of main at `53df317e`. Compared with
[run 52547606534](https://github.com/Antarus66/TeaTaster/actions/runs/52547606534)
at `d41d9aef`. The workflows, generated types and runtime validators, wheel
migrations and failing fixtures were unchanged. Backend and frontend
architecture passed that run. The required aggregate rejected these jobs.

| Job | Step | Observation |
| --- | --- | --- |
| Live API contract | Transition inventory | Reproduced 27 served operations against 26 reviewed entries. Dismissal was absent from the review and strict evidence. |
| Containers and recovery | Startup and restore | The common application fixture expects two versions on a fresh database. Local migration replay contained 13. |
| Workflow integrity | Browser policy and rollback | Uses the same fixture before exercising the policy modes. The failure by itself says nothing about a live policy. |
| Browser | Registration through erasure | Local English desktop GitHub reproduction found 136 Shino choices on the anonymous result. The old check expected 142 from a different edition. |

The browser exercises mock provider exchanges and real local API requests.
Production decisions require separate, protected observations.

## Review of the repairs

The work is limited to release checks and evidence. No model, migration,
service, transaction, authorization, public response or screen changed.

| Design question | Caller and observation |
| --- | --- |
| Responsibility | Accounts owns dismissal. The transition inventory links its own 204 probe to the existing endpoint. The release checker requires a distinct observation. |
| Configuration | The browser journey uses the composition on the saved wheel. Tests cover 136 outer choices on TeaWheel and the 120, 10 and 12 choices on TeaRoom. |
| Substitution | The launch tests reject acceptance in place of dismissal, wrong methods, duplicate keys and a receipt for a different revision or generated input. |
| Consumer scope | The anonymous browser reads only the shared result. The authenticated owner exports the account. Both requests are checked separately. |
| Application boundaries | The rehearsal invokes the existing catalog service for edits and the public endpoint for reads. No transport code was added to the service. |
| Shared decisions | The controller uses the journal's duplicate-key rejection. Independent contract, review and evidence inventories are compared by operation. |
| Simplicity | The browser compares IDs, ring membership and saved selections with visible controls. Count-only checks miss a duplicated or misplaced entry. |

### API and public results

- The inventory and recovery protection tests passed. The 23 historical
  mappings remain intact. The six account additions, mapped operations
  and readiness cover 27 distinct operations.
- The three wheel tests passed, including missing, extra, duplicate, moved
  and deselected entries and changes to saved and public data. The workflow
  integrity check requires this step and rejected 15 unsafe variants.
- The direct free journey passed 12 times. Each language/provider pair
  (English/GitHub, Ukrainian/Google, Czech/Facebook) used the header and
  details at 390 × 844 and 1440 × 900. Each run verified one registration,
  save, anonymous read without private notes, authenticated export,
  confirmed erasure (204) and anonymous reload (404). No third-party,
  payment, tracking, unexpected API, private guest or server errors were
  observed. The disposable gateway was removed.

### Package review

The local release controller now requires the dismissal observation.
The following SHA-256 values identify the outputs of
`python3 -B deployment/provider/package.py`. Rebuild and compare the
installed packages before enabling a protected job.

| Local output | SHA-256 |
| --- | --- |
| Controller | `dd77d267442ceb5af1bff15b69c32f34b3a1b256888eed23f345cd9d51eeea78` |
| Layer | `ed9fe65a75590b8cdc725a0d2478d808f674106c197c3489a72947307898e980` |
| Worker | `0deb854aea641ff2a98ccfb200850646b0e541233b9912b801c2c8e84278fb89` |

### Live checks

See [deployment checks](../deploy-lightsail-neon/verification.md#29-december-2026--mail-and-domain).
Task 3.2 uses the authenticated round trips on 28 and 29 December 2026,
the operator’s confirmation of inbox and spam monitoring and the provider’s
written manual replacement procedure. Rehearse the hold and recovery before
task 3.3. These observations do not authorize a DNS switch or production use.

### Local integration before push

The repair includes the Storybook-only update at `b0ed4be2`. Local checks
passed for 142 deployment tests, 10 Node checks, workflow policy,
actionlint and 45 OpenSpec items. The CI workflow SHA-256 is
`7116478b95ee298b26a7da5569ef7dc213ae93478dd9d8dea7a34192da40aaa2`.
There is no installed binding for this new digest in this evidence.

The recovery fixture checks four legacy versions, eight shared TeaWheel
publications and one shared TeaRoom publication. It compares the two
subsequent TeaRoom edits with the starting tree, the saved public result
and private notes. The pending-migration probe runs on an empty database
before the irreversible catalog install. The full database is preserved
through the restart and restore checks.

Both full rehearsal commands passed after a retry of the startup probe.
They covered initial startup, repeated setup, isolation, interrupted
import, rollback, restored publication history and credential rotation.
Missing, substituted and mistranslated records were rejected. Report-only,
enforcement and rollback each covered 30 distinct documents with zero
application policy violations and zero page errors. The source and locked
Python and JavaScript dependency audits also passed.

### Strict API checks

On the clean baseline, generation and comparison left the types and
runtime validators unchanged. All 152 response cases, 148 JSON validators
and 22 strict transport tests passed. Strict gateway runs on the same
source covered 466 cases with flags enabled and 394 with flags disabled,
plus 210 retired-route denials in each. Dismissal and a repeat returned
204. Invalid input, a missing CSRF token, unsupported form data, media
negotiation and stale input returned 400, 403, 415, 406 and 409. Historic
wheel reads passed. A timed-out run was discarded and repeated with the
original timeout. These are local results with a disposable database.

### Notice review

All nine fields from the domain plan and applicable business record
matched the current preview. The identity check, 12 notice tests and
60 historical documents in both build contexts passed. A private draft
removes the introductory preview paragraph from the three privacy texts.
The other nine texts, including the terms, are unchanged. No new
acceptance is proposed. This is pending operator and provider review.
No effective date, public profile or release fingerprint was set.
The release build rejected the preview. The production fingerprint
cannot be calculated without the new approved public profile.

## First repaired push

[Run 52556200809](https://github.com/Antarus66/TeaTaster/actions/runs/52556200809)
for `8450ed374e2668d420ab794121736549d3795099` completed on its first
push attempt. GitHub Actions reported success on Backend, Frontend
architecture, Browser, Live API contract, Containers and recovery,
Workflow integrity and the Tea Taster CI aggregate. It ran before branch
protection. The subsequent scroll-panel commit changed the main tip.
Neither a later revision nor a production release inherits this result.

On the clean repair commit, local regeneration left both generated files
unchanged. The two strict runs repeated the baseline counts with the same
source digest prefix `9fb8449da303` and input prefix `d2172ae2152b`.
Revalidating each report under its matching flag setting passed. Local
design verification passed 728 unit cases, 772 Storybook checks and
19 visual boards without changing the references.

### Frontend review

The Storybook catalog owns the accessibility scan. A separate local
frontend run found a contrast failure during the Provider actions play
sequence. The snapshot showed both Facebook and GitHub tooltips after
focus moved to GitHub. All three final states passed a separate scan.
The product, component API and typed story remain unchanged.

- **Readability.** The catalog names the provider stories and the final tooltip.
- **Predictability.** Wait for the GitHub selection, a single tooltip and
  full opacity. Keep the existing contrast rules and timeout.
- **Cohesion.** The timing check stays beside the other catalog checks for
  animated states.
- **Coupling.** The test uses accessible roles and the existing status value.
  It does not depend on generated style names.
- **TypeScript.** The existing typed example owns the provider selection.
  The JavaScript test adds no exported interface, cast or suppression.
- **Evidence.** Sign In, Ukrainian Phone and Czech each passed five repetitions.
  Account coverage included Review Terms, Offline, Verified Export and
  Verified Delete. Notices included Operator, Privacy, Terms, Cookies and
  Unavailable. Review included Public, Public Partial, Public Loading and
  Public Unavailable. The one-page account design remains unchanged.

The full gateway rerun on the repair commit passed all 170 browser
journeys, including the six that failed under load, then passed all
13 flag-enabled cases. The disposable gateway and its database were
removed. The separate frontend rerun on that commit passed 771 of 772
catalog checks. The provider tooltip timing issue above was the one
failure. The follow-up test uses the scroll-panel commit as its base.

Full local frontend verification with the targeted catalog wait on
`c67348b0` passed the production build and continuity checks, 45
architecture tests, 729 unit tests, 778 Storybook checks and 19 visual
boards. No browser or application code depends on the new wait.

The parallel calendar change at `5163e468` added 49 API cases. A separate
clean regeneration, check, validator suite and strict gateway run in
each flag state passed 515 enabled and 443 disabled cases, with 210
retired requests denied per run. Each checked dismissal and a repeat.
The generated files remained unchanged. The source digest changed.
Repeat the combined verification on the final protected revision.

### Initial combined checks

The full backend check passed on a clean copy of `8450ed37`. Three
earlier runs exceeded the Docker command timeout during the Django
tests. The fourth run used the same timeout and the same test inventory.
It passed all 115 harness tests, 453 Django tests and 33 repeat tests
without the historical adapters. Neither suite skipped a test. It also
passed the 181 historical requests, 37 application migrations, 27
operations and two seed runs with 341 stable identifiers. The scenario
inventory counts cases. It cannot verify behavior by itself.

The follow-up based on `5163e468` passed 142 deployment tests, 10 Node
tests, all 15 workflow denial cases, the source and dependency audits
and 47 OpenSpec checks. Tasks 1.7, 5.1 and 5.2 record the initial
verification. Run groups 5.1 and 5.2 again on the final revision with
the approved inputs. Keep provider access and public traffic closed.

### Integrating the GitHub-only release

On `dae5f4f6`, [Actions run 52569236101](https://github.com/Antarus66/TeaTaster/actions/runs/52569236101)
passed Frontend architecture, Browser, Live API contract, Containers and
recovery and Workflow integrity. Backend failed on the populated upgrade
after both backend verification modes passed. Tea Taster CI refused the
revision. No permission, profile or deployment changed as a result.

The backend harness owner corrected the comparison in `ca917db0`.
The original check in `testing/backend/upgrade.py` compared the v2 timeline
to a snapshot without profiles. Its first difference was
`upgrade.http.timeline.profile_faces`. The caller `original_shape` now
uses `check_room_profiles` only for the upgraded representation. It checks
both publications, the edition, drawing slots and the exact groups on
each result before comparing the historical fields. The check works on
the test response. It changes no application queries, permissions, locks,
transactions, migrations or snapshots.

The local `python3 testing/backend/upgrade.py` retest passed both migration
histories through `0031_descriptor_decisions`. It also verified the original
records, the v2 cursor, receipt replay and read-only rollback. See the
[account review](../complete-production-authentication/verification.md#backend-review-on-dae5f4f6)
and [browser results](../verify-public-launch-readiness/verification.md#verification-on-dae5f4f6).
Require a new green run on the combined head and repeat the checks on
protected main. A passing local test cannot replace either run.

### Updated catalog from `c14e960f`

The catalog on main changed while the release checks ran. The earlier
counts above describe their original revisions. The integrated checkout
at `e9f4461c` contains main's complete upgrade harness, including the
separate timeline profile checks. No migration or product code was
modified to accommodate the release tests.

A disposable PostgreSQL 17 database applied migration 0032 and seeded
11 publications. Only the two original Room publications remain outside
the shared collections. All eight TeaWheel publications and the shared
TeaRoom publication retained the reviewed revisions and translations.
Renaming and retiring the test leaf produced only the two expected new
Room publications. The resulting total was 13. The probe rolled back
the edits and removed its test database.

The free journey checks 128 TeaWheel aromas against the saved and public
results. TeaRoom retains 120, 10 and 12 choices in its three rings. All
four wheel tests passed, including a matching but obsolete 136-aroma
fixture. The [first migration check](../../../deployment/HOSTING.md#database-and-worker-checks)
applies before task 2.2. The disposable run supplies no evidence about
records in the managed database.

### Rechecks after the catalog update

- The isolated rehearsal on `1d058a69` passed startup, recovery, repeated
  setup, role separation, interrupted import, restore, rollback and
  rotation. Both gateways rejected retired requests. HTTPS, staff policy,
  limits and local security events passed.
- The combined backend on `5cbdcd4f` passed 116 harness tests, 464
  application tests and 36 repeats without the historical adapters.
  No skips or missing tests were reported. The 871 scenario inventory
  remains a count. The check covered 38 migrations and 280 stable IDs.
  Both populated migration paths passed through 0032. All 146 deployment
  tests, 15 workflow denial cases and 12 mock account journeys passed.
- On `5ac798c3`, regeneration and the schema check agreed. The 152
  response cases and 22 strict transport cases passed. The two live
  local checks verified 519 and 447 requests, plus 210 retired denials
  each. The source digest was
  `5f7d3b86b53f74065044de01e98a8569eeaab2beea53596328f7c162edf1c80f`.
  The generated input digest was unchanged from `dae5f4f6`. Eight
  album and notice tests and 258 accessibility and layout checks passed.
- In the first local catalog run, 173 of 174 journeys passed. The
  remaining infusion test looked for Raspberry in the Bright fruit
  panel. The seed and the rendered panel place it under Ripe fruit.
  Opening that family before selecting Raspberry retained the keyboard,
  draft and infusion assertions. All six tracking tests passed with that
  step. No timeout or baseline changed.

The release checks must use fresh evidence for the protected main revision.

### Managed database rehearsal

[Run 52575333040](https://github.com/Antarus66/TeaTaster/actions/runs/52575333040)
on `be8e73da` rejected the database group. Running the same three groups
locally isolated the failure to `testing/deployment/role_fixture.py`.
The release tests still expected the old descriptor, placement and archive
counts. The catalog checks in `verify_wheel_catalog` now match the reviewed
0032 inventory. They also verify 142 distinct TeaRoom members and 128
distinct TeaWheel members with 204 distinct descriptors across both.
The migration, backup and runtime identities run the same read checks.

The isolated PostgreSQL 17 retest passed setup, atomic grants, reader
restrictions and runtime access. The synthetic restore and two removal
passes also passed. No permissions, migrations, production settings or
data changed. This does not verify the actual Neon roles.

The combined gateway rerun on `be8e73da` passed 175 journeys, all 13
additional flag cases and all four provider combinations. The separate
frontend and design runs covered 790 unit tests, 822 Storybook checks
and 19 boards. The latest source check also passed after the tracking
test adjustment. These local runs do not authorize deployment.

## 29 December 2026 · private setup checks

[PR 5](https://github.com/Antarus66/TeaTaster/pull/5) passed all seven
[checks](https://github.com/Antarus66/TeaTaster/actions/runs/52595788111)
at `9716f798`. The merge at `9c98bea6` has the same tree. This verifies
the source for the private worker and operation map. It grants no cloud
access. The isolated rehearsal on that source rejected interrupted imports,
a missing removal event and an outdated watermark. The two replay passes
completed and the temporary projects were removed.

The combined follow-up passed 205 offline deployment tests, workflow policy
and fifteen negative cases, lint and formatting for the changed Python
files and all 49 strict OpenSpec validations. The checks cover the following
parts of the six open changes.

- Require the same closed gate version after draining writers and before
  backup and setup. Bind the exact reviewed deployment before starting
  a replacement. Reject a changed version or missing readback.
- Match the review, quota, alert and credential jobs to the active release.
  Reject stale references and replays. Use a fixed notification destination.
  The other fifteen operations still need protected implementations.
- Check independent recovery alarms, archive age, inventory and the expiry
  policy for current and historical S3 versions. Keep schedules disabled.
- Verify isolated staff challenge, revocation and expiry behavior. The
  protected entry broker and operator enrollment remain open.
- Exercise GitHub-only session discovery and disabled sign-in denials with
  fixtures. Real browser and provider observations require the closed host.

None of these results substitutes for live account permissions, alert
delivery, spending approval, a protected restore or release authority.
Keep the preview profile and both release actions disabled. Leave DNS and
mail signing at the current provider pending a separate decision.
