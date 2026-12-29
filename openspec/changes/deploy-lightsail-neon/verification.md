# Hosting verification on 27 December 2026

This record covers the local hosting branch, based on d48bb5f. It does not
authorize spending, staging, deployment or any change to main. Local checks
are checkpoints. Never copy a receipt between revisions.

## Combined launch review

Merge `732a8ab` combined hosting `cfed9a4` and the verified launch handoff
`3ea7865`. It excludes the separate nine-change review branch. The two
conflicts concerned the dependency inventory and the completed terms UI
check. The reviewed inventory includes the recovery libraries. The UI
check passed again. Commit `584c25a` checks encryption evidence, and
`710e0f3` adds real certificate tests and validates the managed credentials
before rendering a deployment.

The [launch schedule](../verify-public-launch-readiness/parallel-plan.md)
and [launch verification](../verify-public-launch-readiness/verification.md)
identify the product owners. All nine outcomes are present in this checkout.
There is one migration chain through 0016, one v2 type and validator pair,
one set of notice snapshots, one shared release decision and one set of
account and consent fixtures. These match the handoff. No new migration
or notice version was necessary. The shared input fingerprint starts with
`cfc4a14f886c`.

| Launch change | Local result and remaining dependency |
| --- | --- |
| Application identity | Archived. The approved operator and copyright remain separate from fixture contacts. Verify domain, business address and mail routes. |
| Source ownership | Keep all reviewed notices. Resolve the [distribution holds](../../../THIRD_PARTY_NOTICES.md) on the final artifacts. |
| Public legal information | Seven builder checks passed. Both image contexts match 12 immutable preview notices. A reviewed public version and actual provider facts are pending. |
| Terms acceptance | Registration, renewal, cancellation and pending access passed. Preview notices remain ineligible. |
| Account | The one-page layout, verified export, erasure and cross-device proof checks passed. Verify the privacy contact before launch. |
| Data retention | Archived local policy. The job uses only the runtime password file. Verify real journal access, delivery, scheduled runs and disposal of every backup version. |
| Sharing | Revocation survived restore. Resolve the conditional reporting decision. |
| Sign-in | Mock GitHub, Google and Facebook exchanges passed. Verify actual registration, callback and deletion settings with each provider. |
| Readiness | Keep the [follow-up register](../verify-public-launch-readiness/follow-up.md) open. Hardening 5.3 and 5.4 require the intended private host. |

The continuity check requires 28 live Storybook prototype IDs under
`c107b2b`. Keep the Launch study pending a decision on the conflicting
cleanup tasks. No prototype ships as a production route.

## Combined local results

- Both backend modes passed 112 harness tests, 322 Django tests and 21 without historical adapters. No failures, skips, missing or duplicate IDs. The populated upgrade and read-only rollback preserved the historical data. The harness counted 16 migrations, 181 compatibility requests, 26 schema operations and 170 stable seed identifiers.
- Strict frontend verification passed 384 unit tests, 364 Storybook checks, 19 visual boards, the build and continuity review. All 128 mock gateway journeys passed. At `710e0f3`, 12 independent guest-to-erasure journeys made 3,879 requests in three languages across desktop and phone. Each shared result changed from 200 to 404. There were no third-party requests or unexpected API routes.
- Development generation and pair verification passed without drift. The strict disposable gateway checked 258 responses and 210 retired cases. Always regenerate the local report on the exact final revision. Never reuse the source digest from either parent.
- All 76 deployment tests passed. The managed test used an isolated PostgreSQL 17 listener with a temporary certificate. It required TLS and refused both an unknown issuer and a mismatched hostname. Missing credentials and stale values after rotation were refused without printing the secret. Compose defaults and reader isolation passed.
- The [recovery rehearsal](../../../deployment/DRILL.md) and `testing/deployment/restore_privacy.py` applied removals twice. No restored sessions or revoked grants remained. Missing events and a stale watermark blocked recovery. The source and unrelated records stayed intact. The restricted timer check refused excess rights, extra secret mounts and serving credentials. The new CI steps run these checks and the twelve full journeys.
- The mock storage checks now require encryption metadata on writes, receipt reads, archive metadata and restore reads. A checksum alone cannot pass. Live encryption, permissions, actual deletion by day 30 and alert delivery remain unverified. Keep both protected switches off.
- At `710e0f3` the three linux/amd64 production images built locally. The constrained gateway test passed with its synthetic API upstream. The simulated PR produced `eligible=false`. The real Compose application passed local HTTPS checks, role separation, interrupted import, credential rotation and read-only rollback. Workflow lint, eight policy rejection tests and the local dependency and secret scans passed. Hosted CI and cloud timing remain pending.

## Earlier hosting checkpoints

- The account and consent checkpoint passed type checking and 66 focused HTTP and account tests. The 26-operation development schema and runtime validator pair regenerated without drift. The strict live run at 28f4bec passed 258 responses, 210 retired denials, 146 offline response examples and 22 transport checks. The receipt test rejected stale time, wrong mode, altered source, revision or pair and incomplete inventories.
- On the hosting branch, `python3 testing/backend/verify.py` and its strict mode passed. The harness counted 111 checks, 309 Django tests plus 21 without historical adapters, 181 historical HTTP requests, 16 migrations and 170 stable seed identifiers. No skips or missing test IDs were reported. The inventory of 635 scenarios is not proof of their behavior. The populated upgrade check covered existing data, read-only rollback, migrated consent, purge and exact replay.
- Strict `npm run verify:frontend` passed on macOS with Node 24, including design verification, 367 unit tests, 360 Storybook checks, 19 visual boards, production build and continuity. The isolated mock gateway passed all 111 journeys including first-time provider sign-in and cancellation. The reviewed drawer uses a new member reference on both systems. Original images remain intact. The separate Linux rehearsal passed all 19 boards. Unknown platforms, missing stories and deliberate pixel drift failed as expected. Hosted Linux CI still needs its own run.
- All three linux/amd64 production images built locally. The PR rehearsal yielded `eligible=false`. Separate packaging fixtures exercised both permitted profile shapes and denied previews, changed fields, pull requests and merge groups. A trusted synthetic push produced the expected file inventory and digest manifest. The privileged selector rejected missing, expired, malformed and duplicate artifacts. No real promotable revision exists.
- At c206e80, 59 deployment tests, workflow policy and actionlint passed. The closed edge and three constrained images passed the offline smoke check at 0.5 CPU and 1 GiB total, with an in-memory upstream behind the real liveness wrapper. The Compose rehearsal exercised Django, PostgreSQL, HTTPS, repeated provisioning, interrupted import, secret rotation, limits, staff denial, private readiness and rollback. Browser policy tests passed in report-only, enforce and rollback modes with zero application policy violations or page errors.
- On a separate offline PostgreSQL 17 socket, the managed role fixture exercised first setup, interruption, two concurrent retries, migration and grant rollback. It verified the reader cannot write or create tables even after overriding read-only mode, cannot advance sequences, and cannot retain elevated privileges. Runtime verification passed. No connection to Neon was made.
- The [recovery rehearsal](../../../deployment/DRILL.md) restored a synthetic pre-removal dump into an isolated PostgreSQL instance, refused incomplete input, replayed twice and verified erased accounts, purged records, revoked links, invalid sessions and unrelated data. S3 responses were simulated. The independent verifier and protected storage have not been installed. Both monitoring and restore reject a copy at 26 hours.
- The performance checks require four separate device and database groups, each with four or more bursts of five visits. They accept 2500 ms exactly and reject a higher p75, missing evidence or a failed visit. Five simultaneous desktop and five phone sessions selected Berries and Raspberry through a local gateway. A page missing the wheel timed out and failed closed. This does not measure a Lightsail node or a suspended Neon database.

## Implementation review

The hosting integrator owns CI, managed configuration, image packaging,
closed admission and backup transport. Product UI stays with the launch
implementer. Shared production components and typed catalog examples remain
the visual source. Readability comes from separate jobs and named failure
checks. Predictability comes from locked inputs, immutable image references
and explicit manual actions. Client verification stays with its existing
contract tools. Deployment consumes a redacted receipt without importing
feature state. No handwritten TypeScript aliases or browser API types were
added for hosting. The generated pair remains checked as a unit.

| Backend review | Decision |
| --- | --- |
| Responsibility | Connection policy, setup roles, serving and liveness have separate owners. |
| Extension | The external profile is explicit. Compose keeps its mounted credentials. |
| Substitution | Both profiles retain internal readiness and deny public operational routes. Real TLS and role behavior still need managed-host evidence. |
| Interfaces | Bootstrap, migration, serving, reader and recovery have distinct recipients. No serving container receives a setup password. |
| Dependencies | The startup probe and management jobs do not use a product HTTP view to access the database. |
| Reuse | Both release paths use the shared launch decision. Recovery invokes the existing removal command. |
| Simplicity | One node, one listener and no recurring database liveness query. Recheck readiness after startup or on explicit release inspection. |

No new permanent harness exemption was granted. Deployment authority,
identity-provider settings, effective IAM and SQL permissions, independently
published removal heads, private alert delivery, backup expiry, approved
mail routes and real performance are pending. The controller adapters are
tested locally with doubles. Keep release and recovery enablement off until
the corresponding protected implementation, authorization and checks exist.

## Local recovery automation after the launch handoff

The deployment owner verified tasks 4.1–4.3 with a synthetic PostgreSQL 17
database, isolated worker and simulated provider APIs. The 15 recovery tests
included interrupted credential cleanup, corrupt and stale archives, policy
separation, skipped jobs, an overdue drill, missing metrics, old versions
and a differing source journal. The 81-test deployment suite passed.
The isolated run took about 11 seconds including negative cases. A different
row-count digest failed. Replaying twice, runtime grant verification, private
readiness and a rolled-back sequence-backed insert passed. One transaction
exports the snapshot for counts and the dump. A separate restricted worker
checks the restored state before recording success. No private records
enter the receipts. No new backend exceptions or product schema changes.

See the [drill runbook](../../../deployment/DRILL.md) for reproduction.
The rendered AWS policies and scheduler are local templates. Only provider
checks can establish effective permissions, actual alert delivery, head
publisher isolation and deletion by the 30-day deadline. These remain open
in 4.4 and group 6. No scheduled job was enabled.

## Local delivery while tasting styles remain separate

Group 5 uses disposable environments. The hosting integrator exercised
owner preparation, private admission, rollback and interruption in
[the controller suite](../../../testing/deployment/test_controller.py).
The local deployment suite passed 115 tests. Workflow policy checks,
actionlint, strict OpenSpec validation (34 items) and the checkout secret
scan passed. The [offline guide](../../../deployment/DELIVERY.md) explains
how to reproduce this work and which provider bindings are still absent.

- The controller checks the dispatch, current branch policy, workflow
  hashes, both GitHub artifacts, exact Docker IDs and independent registry
  readback. The simulated workflows rejected unauthorized or replayed runs,
  bad archives, unknown costs, overlapping attempts and a missing trusted
  workflow boundary. The isolated package rejected absent account bindings.
- Simulated cancellation between provision and migration, backup failure,
  unhealthy startup, stale approval, changed protected observations,
  expired trial and failed smoke checks blocked release. The edge program
  rejected expired access without a controller cleanup callback. Timings
  were synthetic. No real performance result was collected.
- Backend verification and strict verification each passed 112 harness
  tests, 322 Django tests and 21 without historical adapters. The populated
  upgrade and read-only rollback passed through the existing 0016 path.
  Two-database privacy restore, replay twice, scheduled retention, production
  Compose rehearsal and browser privacy rollback passed on disposable data.
  No application module, schema, user interface or generated type changed.
- Preserve both applied migration paths when a reviewed styles handoff
  arrives. Retest a fresh install and both upgrades, then regenerate the
  contract and repeat verification on the combined revision. Current proof
  excludes tasting styles.

Groups 6 and 7 remain open. No account-specific layer was installed, no
remote change was made and no charges were authorized. Real permission
denials, all-version expiry, alert delivery, private candidate performance,
OAuth, staff MFA and launch decisions still require the intended host.
Preview notices, missing contact fields and upstream rights remain blockers.

## 28 December 2026 — private preparation

- 6.7 passed for the planned apex. ACM issued the US East (N. Virginia)
  certificate. Queries to all three existing and four proposed nameservers
  agreed on validation, MX, SPF, DMARC and two DKIM selectors. Route 53 has
  eight sets including its own NS and SOA. No website records were added.
  The parent still delegates to Český hosting. Keep 6.6 and 6.10 open
  pending the provider's response about external DNS and DKIM rotation.
- The offline preview matches the three callback paths in DOMAIN.md.
  Reopen 6.7 if the host changes. Provider registrations and live callbacks
  remain unverified. The operator profile has no missing fields but notices
  are still previews. Release authorization is false.
- The four GitHub environments restrict deployment to main. Branch protection
  remains deferred. Recheck writers with fresh authentication. No production
  service or distribution exists. Neon still needs restricted roles.
- The approved local limits are $15 hosting and $25 total monthly. A fixed
  renewal estimate of about $20.82 before variable charges assumes 21% AWS
  tax, one DNS zone and both mailboxes. Rounding each line up gives $20.83.
  This estimate cannot authorize spending. Keep the existing AWS alert.
- The isolated PostgreSQL rehearsal found 170 original and 171 standalone
  catalog entries. The reader now has to match the migration account for
  both groups. Role isolation, TLS rejection cases, offline recovery replay,
  117 deployment tests, 12 notice tests and workflow policy checks passed.
  Repeat on the reviewed revision and verify the actual host separately.
- Backend verification passed with the pinned Ruff version, including 112
  harness checks, 369 application tests, 33 tests without historical
  adapters, 181 historical HTTP requests and two seeds with 341 stable IDs.

### Bare domain retained after provider response

The owner selected the apex. No new certificate or redirect is needed.
Support confirmed external mail hosting with copied records and offered
to stop automatic key regeneration. No such change was requested. Keep
6.6 open for the rotation procedure and 6.10 blocked until it is verified.

The parent returned the original three nameservers, a 172800-second NS
TTL and no DS record. All 49 answers from the original and proposed servers
matched the private baseline. An offline model held on 42 individual missing
records and DS drift and simulated reverting delegation on TLS, denial and
mail failure. This does not prove registrar rollback or cache propagation.

GitHub displayed the subject prefix used by the local role templates.
Workflow lint and fourteen synthetic denial cases passed. The access review below supersedes the earlier authentication gap. Branch protection remains deferred.
No AWS role was installed and neither release switch was enabled.

### 28 December 2026 — authenticated writer and billing review

GitHub showed owner-only access, no invitations, no deploy keys and no
installed repository apps. Each of the four deployment environments has
one protection rule. GitHub Free showed zero billable Actions spend for
December at inspection, below one cent of included compute consumed and
0 GB of 0.5 GB storage displayed. These are account totals.

Git transport and the GitHub API agreed on main at
`024489a644493a2237e4de6a13024940725801d2`. The repository and owner
IDs matched. All seven checks passed from GitHub Actions (app 15368).
The local revision and pending edits have no such result. Keep 6.1 open
for branch protection and passing and failing PR evidence.

The offline environment inventory matches all four release and eight
recovery variable names, excluding the two activation switches. Only the
backup environment needs the parameter name and only the drill environment
needs the journal bucket. Nothing was uploaded. Both preflights still
deny release. AWS initially showed three service-linked roles and zero
identity providers.

## 29 December 2026 — mail and domain

- 6.6. Support passed on 28 December and privacy on 29 December.
  Both routes passed inbound delivery, replies with SPF, DKIM and DMARC,
  and return delivery. Sender and reply fields kept the private address
  out of the public identity. The operator confirmed monitoring both inboxes
  and spam. The support result uses the earlier complete round trip. A
  later test without a reply did not count as evidence. These results
  supply the contact checks for legal 1.2–1.3 and account 4.2.
- The provider confirmed continued mail with external DNS and explained
  the signing procedure. Automatic replacement must be stopped on request.
  The provider replaces keys before releasing the new records. Inbound
  mail continues. The [maintenance procedure](../../../deployment/DOMAIN.md#first-dns-migration)
  holds outbound mail until the records and authenticated replies pass.
  The operator must separately approve any change to key handling.
  No keys or delegation changed. Repeat both delivery checks after the switch.
- An offline rehearsal used the seven saved server answers and synthetic
  replacement records. It detected 42 individual missing shared records
  and refused to resume with partial replacement, stale resolver answers
  or missing authenticated test receipts. Restoring old DNS alone failed
  the simulated signer check. Verify the actual outbound hold and closed
  distribution before switching. No test messages came from this rehearsal.
- 6.7 and 6.10. All 49 answers and TTLs matched the saved baseline
  across three current and four proposed nameservers. The parent still
  delegates to the original three, with a 172800-second TTL and no DS.
  The rollback copy is private. Recheck ACM coverage and expiry and
  verify the closed distribution before making any change. No records,
  key settings or delegation changed.

For the recheck of 6.7, the public certificate transparency record for
the single name `teawheel.com` matches the previous ACM readback and
expires on 14 July 2027 at 16:40:09 UTC. The public record does not show
current ACM attachment or renewal eligibility. Confirm both in the
account when associating the closed distribution. Another 63 direct
queries verified the different zones' own NS and SOA, parking only in
the original zone, and the absence of proposed website targets. Keep
the previous authority, current mail records and validation CNAME intact.

### GitHub and service access

- All four GitHub environments allow only the main branch and no tags.
  Each had one deployment rule, no environment variables and no secrets.
  The default workflow token reads code and packages. Outside contributors
  require approval. Actions cannot create or approve pull requests.
  Workflows pin action commits, but the repository-wide action policy still
  permits all actions. The writer review requires fresh authentication.
- The production database showed PostgreSQL 17 in Frankfurt and the owner
  role only. Role separation, direct TLS checks and backup access remain
  open. Refresh AWS account and billing observations in the console.
  No roles, secrets, resources or billing settings changed.
- For 6.8, the clean source at `8450ed37` reproduced the
  [package hashes](../prepare-first-production-release/verification.md#package-review)
  for an offline review. The verified archives contain 19 controller, four
  layer and three worker Python files. No package was uploaded or activated.

## 29 December 2026 · access and CI

This checkpoint supersedes the earlier account challenges and deferred
branch protection. It covers 1.1 and 6.1. It grants no release authority.

- Repeated offline preflight and domain preview on clean protected main
  `201e4c11`. Both withheld authorization. Compared the remote, repository
  and owner IDs, region, account access, MFA, recovery, registration and
  renewal. Saved private DNS, TTL, DNSSEC, rollback and cost records.
- GitHub required up-to-date pull requests with **Tea Taster CI** and
  **Frontend architecture** from GitHub Actions, including for admins.
  The sole writer has no independent reviewer. All four environments
  allow main only. Paid Actions usage was blocked and billed usage
  remained within the limit at inspection. Recheck after usage posts.
- [PR 3](https://github.com/Antarus66/TeaTaster/pull/3) deliberately omitted
  a reviewed API operation. The [failed run](https://github.com/Antarus66/TeaTaster/actions/runs/52586084232)
  blocked the merge. The test branch was closed without merging.
  [PR 2](https://github.com/Antarus66/TeaTaster/pull/2) included PR 1.
  All seven [main checks](https://github.com/Antarus66/TeaTaster/actions/runs/52586739579)
  passed. The preview emitted a contract receipt only.
- [PR 4](https://github.com/Antarus66/TeaTaster/pull/4) passed its
  [seven checks](https://github.com/Antarus66/TeaTaster/actions/runs/52588498201).
  It separates manual recovery from recurring work and fixes repository
  lookup. The [protected push](https://github.com/Antarus66/TeaTaster/actions/runs/52591713970)
  passed all seven checks and produced only the expected contract receipt.
  Repeat on the current revision before preparation.
- Registered the GitHub OIDC issuer and checked the four destination
  settings. The local role templates matched the workflow names and
  issuer claim names. No workload role was granted. Keep 6.2–6.5 and
  6.8 open for actual charges, alerts, scoped access and live tests.

### Offline provider checks after the protected push

The combined suite passed 158 tests. An incomplete operation map now
blocks before the credential read or service mutation. A registry timeout
after three loads closes the registration connection before maintenance.
The local worker accepted one TLS connection with a temporary test
certificate. It rejected a wrong ticket, nonprivate addresses and failed
handshakes. The test simulated image registration. The real listener,
certificate, versioned job handlers and independent teardown still need
installation and provider checks.
