# Launch readiness

## Context

Only local and production environments exist. Production verification and public operation are two access states of the same deployment. In the linked plans and evidence records, the legacy `staging-*` check IDs, `staging` lock and `requiresAuthorizedStaging` flag refer to authorized verification on production while public access is closed. Keep those identifiers and their enforcement intact.

The existing release checker binds controls to a candidate. The hardening change still has live sign-off work. An independent Lightsail and Neon proposal describes cloud operations. The integrated checkout includes Czech support and the v2 product migration. Preserve the historical prototype revision separately.

## Goals / Non-Goals

Extend the existing checker and evidence flow for this free service. Verify code and deployment settings. No purchase, deployment, credential use, publication, optional error monitor or new backup rotation feature follows from these artifacts.

## Decisions

### V2 acceptance matrix

Start from [the current operations](../../../backend/PRIVATE_API.md) and [strict evidence rules](../../../frontend/verification/README.md#versioned-operations). Verify the 20 integrated product operations and the separate readiness GET. Reconcile the inventory against each candidate. Terms adds two operations and account data adds three. Require all five for the completed launch scope. Check generated aliases, closed controls, plain JSON, negotiated bodies, problem media, 204, HEAD, method and retirement cases independently. Record revision, source digest, input digest and real outcomes per feature. Missing or stale evidence blocks launch.

Exercise real session discovery and sign-out, pending terms, export, erasure, save replay after purge, occurrence-bound trash, conditional grant changes and anonymous public reads. Verify private cache and header preservation through the actual edge. Test retired products on every listener and keep operational v1 paths private in production. Repeat after rollback or any change to the candidate.

### Evidence and authority

Keep deployment/release.py as the decision owner. Extend its existing identity and validation rules. Bind source revision, running images, configuration, policy, credential version, document set, intended host and tested rollback target. Retain the current release controls. Include only redacted identifiers, result, timestamp, reviewer and reference to protected evidence. Exclude secrets, exact tokens and personal data from committed fixtures.

For each conditional control record applicable, inapplicable with basis, or unresolved. Refuse missing evidence, unsupported exemptions, stale results and candidate drift. Scope release decisions to one candidate. A successful local test, draft plan or authorization for preparation never authorizes publication. Reuse the cloud adapter when selected. Keep hardening tasks 5.3 and 5.4 open until their own required production evidence exists.

### Checks on the combined candidate

Verify fixed host and TLS, trusted forwarding, cookies, CSRF, security headers, enforced CSP with the existing promotion safeguards, denied debug and schema routes, private origins, least-privilege database roles and staff MFA. Cover throttling, cross-owner attempts, safe error responses and clean logs. Scan dependencies for known vulnerabilities and the public tree for accidental secrets. Separate vulnerability scanning from the excluded automated license check.

Confirm automatic encrypted database backups, accessible restore keys, 30-day expiry, isolated restoration, erased-data reconciliation, service health, security and availability alert delivery, then a candidate-specific rollback rehearsal. Reuse approved infrastructure without adding error analytics or an automatic rotation job. Record findings in existing release evidence. If an earlier cloud plan requires broader behavior, freeze the disputed integration until the owner reconciles it.

The coordinator runs combined privacy journeys on disposable data in all languages and both sizes. Test anonymous reading, both OAuth entry points, registration, terms updates, private export, cross-account isolation, revocation, scheduled expiry and erasure. Recheck the recovery copy and old sessions. Compare all permanent stories before retiring the shared prototype.

### Implementation scheduling

Use the [parallel plan](parallel-plan.md) and [coverage matrix](coverage.md). Each worker owns one change. The coordinator reserves shared edit windows and checks integration commits. Run the preflight against the actual candidate, then keep production evidence distinct from operational approval. Local fixture failures stop integration. Missing live evidence blocks release even when local verification passes.

## Risks / Trade-offs

- Competing changes alter shared contracts → re-evaluate the implementation base and regenerate once per integrated contract update.
- An alert simulation can give false assurance → verify the real destination separately on the candidate.
- A restore can overwrite live data → test only an empty isolated target, never a populated database.

## Migration Plan

Run new checks in the isolated preparation workflow. Keep public access closed on failure. Roll back only to a compatible, verified target with current erasure evidence. Re-run checks before any reopening.
