# Tasks

Numbers below are local to this change. The headings refer to items 2.1–2.4 in the launch checklist. Record account changes and live results once in the linked owner plans, with redacted evidence references here. Do not copy secrets or receipts into Git.

## 1. CI repairs (2.1)

After 1.1 the API, database and browser checks can proceed independently on separate disposable projects. The integration owner serializes the final run and any edits to shared fixtures.

- [x] 1.1 Pin a clean main revision. Compare its workflows, generated pair and wheel migrations with the [failed run](https://github.com/Antarus66/TeaTaster/actions/runs/52547606534). Record failing job, step and expected versus actual results without response bodies or tokens.
- [x] 1.2 In `testing/transition/inventory.md` and its test cover the sixth account operation with the `dismissNotice` 204 case. Preserve historical mappings. Run `node --test testing/transition/inventory.test.mjs testing/recovery/protection.test.mjs` and prove missing, duplicate and incorrect cases fail.
- [x] 1.3 Reconcile `deployment/release.py` with the reviewed operations. Add negative evidence tests under `testing/deployment/` for an omitted dismissal, wrong method and stale revision. Prove the generated operation set, reviewed inventory and strict evidence list agree without generating one expected result from another.
- [x] 1.4 In `testing/deployment/application.py` check reviewed seed identities and before/after publication instead of the two and four version assumptions. Test a missing version and a wrong historical translation. Run `python3 -B testing/deployment/rehearse.py` and `python3 -B testing/deployment/privacy.py` in full. Require restored results, repeated setup, isolation and all three browser policy phases.
- [x] 1.5 In `testing/deployment/free-journey.cjs` compare selectable entries and saved picks with independent, edition-specific expectations. Include missing and extra choices. From `frontend/` run `node ../testing/deployment/free-journey.cjs` for twelve journeys across languages, entry points and display sizes. Verify hidden notes, authenticated export, confirmed erasure, 404 after reload, zero tracking and cleanup.
- [x] 1.6 Verify accounts and terms, then wheels, tastings and public sharing against the same disposable development gateway. From `frontend/` run `npm run api:generate`, inspect both generated files, then `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` with both `TEA_TEST_FLAGS=on` and `TEA_TEST_FLAGS=off`. Require dismissal, repeat and rejection cases, publishing and historical reads. Reject unexplained schema or service output changes.
- [x] 1.7 Run the combined checks in group 5 locally and require green push CI on the repaired revision before granting provider access. Record every job conclusion. Never bypass a failed, skipped or cancelled job.

## 2. Protected infrastructure (2.2)

Read-only checks may start with group 1. One operator owns all writes under [deployment](../deploy-lightsail-neon/tasks.md) and [provider setup](../bind-private-deployment-services/tasks.md). Wait for applicable account and cost authorization.

- [ ] 2.1 Refresh deployment 1.1 and 6.1–6.2. Verify MFA, recovery, sole writer, exact protected branch and environment rules, required GitHub checks and both passing and failing PR evidence. Reuse matching runs under the same protections. Do not open duplicate test PRs. Confirm prices, quotas, the $15 hosting and $25 total monthly ceilings and delivery of alerts.
- [ ] 2.2 After 1.7 and 2.1 complete binding groups 3–4. Verify OIDC restrictions, protected bucket and parameter permissions, denied cross-role calls, Frankfurt PostgreSQL 17 identity, TLS rejection, migrations and runtime and backup isolation. Record readback and rollback evidence.
- [ ] 2.3 Complete binding groups 5–7 and deployment 4.4, 6.3–6.5 and 6.8. Verify numbered job handlers, packaged layer, isolated worker and a private backup and restore. Use the same verified restore for deployment 4.4 and binding 5.2 when the archive, removal history and test conditions match. Replay removals twice. Prove all-version expiry, denied access, independent failure and stale alerts, daily backups and monthly drill controls before authorized activation.
- [ ] 2.4 For deployment 6.9 near the approved test window, verify a single Lightsail Small origin, closed CloudFront, restricted staff entry and denied direct public access. Record how to return to the closed state before changing DNS.

## 3. Domain and mail (2.3)

The domain owner can verify mail and DNS in parallel with groups 1 and 2. Keep the current nameservers. Follow [DOMAIN.md](../../../deployment/DOMAIN.md).

- [ ] 3.1 Complete deployment 6.7. Recheck www certificate coverage, renewal, expiry, records, TTLs and DNSSEC. Save the www rollback records. Preserve both DKIM selectors, MX, SPF, DMARC and unrelated records.
- [ ] 3.2 Complete deployment 6.6. Verify automatic DKIM rotation and both monitored mailboxes after removing personal forwarding. Retain previous tests as historical evidence only.
- [ ] 3.3 After 2.4 and 3.1–3.2, complete authorized deployment 6.10. Verify www points only to the closed distribution. Recheck TLS, website denial, DNSSEC, delivery and replies. Record rollback results or stop and restore on failure.

## 4. Production notices (2.4)

Review current facts in parallel. The notice owner alone edits the new version and generated snapshots. Approval depends on verified contacts and supplier facts.

- [ ] 4.1 Compare the public allowlist with the approved operator record, applicable business fields, origin and both monitored addresses. Verify regions, transfers, safeguards, logs, storage and deletion periods with actual providers. Track missing facts privately.
- [ ] 4.2 Follow the [publication procedure](../../../docs/legal/README.md) to review twelve texts in English, Ukrainian and Czech, including the operator, terms, privacy and storage notices. Use a new version, preserve 1.0.4 and earlier snapshots, document the acceptance decision and effective UTC time, and record owner approval.
- [ ] 4.3 After 3.1–3.2 and 4.1–4.2, add the approved public profile and manifest entry. Run `node docs/legal/build.mjs --write`, the notice tests, `npm run identity:check` in the frontend and `node docs/legal/build.mjs --release --base <previous-commit>` under identical public inputs. Verify UI and API digests, prior receipts and denial of previews, changed history, future dates and profile mismatch.
- [ ] 4.4 Complete deployment 2.7. Verify the reviewed fingerprint with `python3 -B deployment/promotion.py`, including offline denial. Have the authorized administrator set `TEA_REVIEWED_PROFILE` before the intended protected main push. Confirm a PR or outdated fingerprint produces no promotable artifact.

## 5. Combined checks and handoff

For the final revision, use protected CI results for matching checks in 5.1–5.2. Run only the missing checks locally. Require the exact inputs and outputs, including current strict evidence. Begin 5.3 after the approved build. Complete 2.1–2.4 and 3.3 before 5.4.

- [x] 5.1 Run `python3 testing/backend/verify.py`, `python3 -B -m unittest discover -s testing/deployment`, `python3 -B testing/deployment/workflows.py`, `python3 -B testing/deployment/audit.py` and `openspec validate --all --strict`. Repeat 1.6 and verify current strict evidence on the clean revision.
- [x] 5.2 From `frontend/` run `npm run verify:design`, `npm run verify:frontend` and `npm run verify:journeys`. Record existing account, notice and public result stories, accessibility, desktop, phone and all languages. Preserve the selected one-page account design and reviewed baselines. No prototype is introduced.
- [ ] 5.3 Recheck the protected SHA, six jobs, aggregate result, workflow pins, package hashes, notice fingerprint, three image digests, strict contract receipt and rollback reference under deployment 7.1. Allow later merges only after the ancestry and workflow checks in deployment 2.8. Reject a rewritten history, changed workflow, stale receipt or mismatched digest. Confirm the edge stays closed.
- [ ] 5.4 After 5.3 and the live checks above, hand the exact revision and remaining private checks to [readiness](../verify-public-launch-readiness/tasks.md) and deployment 7.2–7.5. Record the separate owner decisions required for preparation and public access. Verify that handing off the plan changes no traffic.
