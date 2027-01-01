# First production release

## Context

The [failed run](https://github.com/Antarus66/TeaTaster/actions/runs/52547606534) passed backend and frontend architecture. The live API, browser, recovery and browser policy jobs failed. Local reproduction found three independent problems. A repair can expose a later failure in the same job. Repeat each complete job before claiming it passed.

## Goals / Non-Goals

Release the committed free application through the local and production environments. Keep production private until the owner approves the exact verified candidate. The owner can continue merging features separately. No feature, new screen, prototype, consent flow, third environment or paid capability is a prerequisite.

## Decisions

### 2.1 Preserve independent checks

- The generated operation set contains 27 entries. The reviewed transition inventory covers 26. The strict release list also lacks `POST /api/v2/account/terms/dismissals/`. Add the account operation and its own negotiated 204 success case to both checks. Keep the 23 historical rows intact. Test the set against the generated pair, independent live probes and the release list. Simply changing a count would miss a duplicate. Preserve the existing accounts input types, service outputs, validators, dismissal repeat and denial cases. No acceptance receipt can stand in for dismissal.
- The fresh production-shaped database at `d41d9aef` had 13 versions. Both recovery and policy setup use [application.py](../../../testing/deployment/application.py), which expected two at line 87 and four after publication. Review the seed and historical edition identities against migrations. Capture the reviewed starting versions and expected publication changes. Assert identity, approved translations, current and stored labels, shared composition and preserved notes before and after restart and restore. Verify a missing or substituted version fails even when totals match. Retain the actual permission, isolation, replay and corruption checks.
- At `eba709c9` the local registration journey failed at [free-journey.cjs](../../../testing/deployment/free-journey.cjs#L264) with 136 rendered choices on the English desktop GitHub flow. It expected 142. Independently identify the selected edition and match its saved, selectable entries to the rendered set. Compare the edition-specific examples in [sharing](../../../frontend/browser/history/share.spec.js) and [publication](../../../frontend/browser/tasting/publication.spec.js). A lower threshold or counting rendered elements against themselves can mask missing entries. Keep private notes, anonymous endpoint restrictions, reauthentication, export and post-deletion checks. Report only the step, edition and counts on failure.
- These are verification changes. Production account sessions, owner checks, publication transactions, locks and migrations stay unchanged. Route any real data loss to the owning feature and keep the release closed. Reuse production components and their existing Storybook examples for verification. A UI change would require separate design review.

### 2.2 Verify the installed services

The [setup plan](../deploy-lightsail-neon/tasks.md) and [provider tasks](../bind-private-deployment-services/tasks.md) remain the records of live work. Attach results to their existing IDs. The source package in `eba709c9` includes the layer and worker. Numbered job handlers, worker transport, trust and private configuration still need verification. Keep account configuration and credentials outside Git. Repeat package checks after edits to the controller or its inputs.

For the current sole-owner branch policy, check reviewer availability and the exact [authority readback](../../../deployment/provider/tea_host/authority_checks.py). Use existing passing and failing pull requests that show the current required checks and administrator enforcement. Create a test only for a missing case. Resolve discrepancies before enabling invocation. Keep activation separate from permission tests. Check current costs against the $15 hosting and $25 total monthly limits. These ceilings do not authorize a purchase.

### 2.3 Preserve mail during the DNS change

Use the [website runbook](../../../deployment/DOMAIN.md). The previous apex certificate does not establish www coverage. Verify the www certificate and renewal, local mail delivery, authenticated replies and automatic key rotation. Preserve a private rollback copy. Only a closed, verified distribution can receive the website CNAME.

### 2.4 Reconcile production notices

Review the operator, supplier and transfer facts and all four documents in English, Ukrainian and Czech. Use a new version after the [1.0.4 preview](../../../docs/legal/README.md). Preserve prior documents and receipts. Check the effective date, acceptance decision, profile, version and rendered digests against the UI and API. The authorized administrator sets the reviewed profile fingerprint before the intended protected push. An offline fingerprint is insufficient evidence of approval.

### Reuse verification results

Use one result for the same check across setup, hosting and readiness. For build checks, match the exact revision, workflow, inputs and required outputs. Run any missing checks. For live checks, match the resource, configuration and required time window. A local test cannot replace a live check. Repeat checks after a relevant change or expiry and at each required live decision.

Domain control and working mail can be verified before the www CNAME changes. Build the approved images while preparing the closed distribution. Verify the actual route, TLS and mail after the switch. If any approved fact changes, stop and review the affected notices and build again.

## Risks / Trade-offs

- Keep the pinned build if it still passes the ancestry, workflow and artifact checks in deployment 2.8. Replace an invalid build with a verified protected push. Never transfer receipts to another revision.
- Provisioning too early incurs cost. Postpone the node until mail, trust, budgets and recovery checks are ready. Verify actual charges and alert delivery.
- Check both mail routes and authoritative DNS after the website change. Keep admission closed and restore the previous www records if verification fails.

## Migration Plan

There is no application migration in this change. Preserve both migration histories. Keep the previous notice versions, DNS records and verified rollback reference. On first installation keep the edge closed if no compatible previous candidate exists. Revert test changes independently of production data. This change retains the separate first-install recovery and publication procedure under deployment tasks 7.2–7.5. The single-service change owns the default one-run release for established installations. Stop on any failed gate.
