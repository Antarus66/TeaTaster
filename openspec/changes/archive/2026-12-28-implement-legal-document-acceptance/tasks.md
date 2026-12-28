# Tasks

## 1. Receipt contract

Start after publish-legal-information supplies the reviewed manifest. Own backend/tea/features/accounts/terms and its tests. Reserve one migration slot.

- [x] 1.1 Define version and receipt records with UTC time, exact locale and digest. Verify uniqueness, immutable historical lookup and no synthetic records for existing accounts.
- [x] 1.2 Implement verified pending registration and idempotent atomic acceptance. Test concurrent submit, changed terms, cancellation, rollback, expired attempts and repeated callbacks.
- [x] 1.3 Expose typed GET and POST /api/v2/account/terms/ with private no-store responses and CSRF on POST. Test the terms link, accept-terms action, absent or stale controls, pending guest isolation and new session discovery in both media. Verify 200, 400, 403 and 409 cases without leaking a different user’s history.
- [x] 1.4 Provide the receipt reader and erasure contract to account management. Test the read-only existing evidence path and absence of implicit optional permissions.

## 2. Enforce the registration contract

After group 1 reserve the account adapter and access checks with complete-production-authentication. Keep ordinary provider routing and legal reads intact.

- [x] 2.1 Bind new provider registrations to verified pending sessions. Exercise each provider chooser, direct tasting login and cancellation without moving a guest draft prematurely.
- [x] 2.2 Require a current decision on protected member writes. Test direct bypass attempts and continued access to exit, legal information, rights, export and erasure.
- [x] 2.3 Separate change notices from mandatory acceptance. Verify historical account entry, approved renewals and no extra prompt for current members.

## 3. Account frontend

After group 1 consume the public legal reader. Wait for group 2 before live integration. Reserve schema generation and the account translation keys.

- [x] 3.1 Reuse or extend Checkbox, Button and paper layouts first. Add typed examples for unchecked, checked, unavailable, stale and submitted states. Verify keyboard behavior in the catalog.
- [x] 3.2 Add narrow feature aliases, explicit service outputs and independent examples. Test request bodies, success, invalid payloads, stale versions and owner boundaries.
- [x] 3.3 Connect the approved registration card and change notice. Test disabled submit, legal reader focus return, retry, preserved drafts and the existing destination.
- [x] 3.4 For account acceptance, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for terms lookup, initial acceptance, duplicate, stale and returning-member states. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.

## 4. Combined verification

After groups 2 and 3 supply a verified account contract to the data worker. Serialize the final run with other schema changes.

- [x] 4.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [x] 4.2 Verify the permanent stories in `npm run storybook` against the selected A revision 1 screenshots. Cover focus, errors, empty states and long labels at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech.
- [x] 4.3 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys from `frontend/`. Inspect visual differences and record reviewed outcomes. Never replace references only to clear a failure.
- [x] 4.4 Record owner, changed paths, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, command outcomes and gaps in the feature review. Check the seven-file rule and confirm unrelated resources remain unchanged.
- [x] 4.5 Give the permanent registration story IDs and comparison evidence to the coordinator. Confirm the shared [comparison and retention record](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership).

## Backend evidence

At 88431ea plus the ownership-lock follow-up, `python3 testing/backend/verify.py`
passed 299 application tests, 21 without legacy adapters and 111 harness tests
with zero failures, skips, missing or duplicate IDs. It verified 16 migrations,
181 historical requests, 23 operations and 627 inventoried scenarios.
The inventory checks coverage declarations only. Dedicated tests cover
provider registration, current and stale consent, distinct members, cancellation,
atomic rollback, duplicate requests, receipt erasure and protected writes.
Tasting correction verifies ownership and terms in its existing row lock,
keeping the four-read budget. Account-rights integration still needs the
separate export and erasure resources.

The [registration and write review](backend-review.md) records the focused
server checks for 2.1 and 2.2, including expiration, replacement, duplicate
submission, revocation and mandatory renewal. Keep both tasks open through
the browser and account-rights checks on the combined candidate.

## Combined retest

The integrated Django tests verified protected writes and continued access
to account reads, export and erasure. The required-update browser case
verified navigation, the privacy route and exit. The terms API matrix
covers pending, duplicate, stale and returning states. See the
[combined evidence](../../verify-public-launch-readiness/verification.md)
and [story comparison](../2026-12-28-implement-account-data-management/tasks.md#prototype-ownership).
