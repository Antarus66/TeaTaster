# Hosting verification on 27 December 2026

This record covers the local hosting branch, based on d48bb5f. It does not
authorize spending, staging, deployment or any change to main. Local checks
are checkpoints. Never copy a receipt between revisions.

## Integration order

The [launch plan](../verify-public-launch-readiness/parallel-plan.md) owns
the nine application changes. Its implementer is preparing a tested handoff
on a branch with common ancestors. Wait for that exact revision. Do not mix
in the separately exported nine-change review diff. Preserve the two local
archives, account and consent work, the approved single-page layout, the
three languages and the original visual references. Compare changes from
the common ancestor, including any prototypes deliberately retired there.

| Area | Required before marking the combined revision ready |
| --- | --- |
| Identity and rights | Compare the operator record with the controlled domain, public address, contact routes, approved copyright and final upstream notices. Resolve missing distribution rights. |
| Notices and acceptance | Keep previews ineligible. Review supplier and transfer facts, compare the effective digest across the built UI and API, and test registration, renewal, cancellation and historical receipts. |
| Account | Merge verified export, protected erasure and device proof cleanup. Retest both media, stale controls, cross-tab expiry and changing owners. Preserve access during required terms updates. |
| Retention | Keep the restricted retention job, its runtime mapping and verify_runtime_access alongside managed reader grants and production liveness. Check delivery on every removal, the independent watermark and restored sessions. |
| Sharing and authentication | Verify note selection, revocation after restore, cache and log controls, provider callback races, provider-specific deletion rules and the reporting determination. |
| Readiness and hardening | Run every check on a clean combined revision. Match the private host, rollback target, independent evidence and all conditional decisions before asking the owner to publish. Keep hardening 5.3 and 5.4 open until verified there. |

Use [the recovery guide](../../../deployment/DRILL.md) and run
`python3 -B testing/deployment/restore_privacy.py` from the root once the
launch fixture is integrated. Include that fixture and the restricted
retention rehearsal in CI after the handoff. Check the planned day-30
expiry on all stored versions. No additional backup rotation scheme,
application error tracker or licence automation is included.

## Rehearsal results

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
