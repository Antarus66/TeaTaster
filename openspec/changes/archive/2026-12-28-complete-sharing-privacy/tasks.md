# Tasks

## 1. Delivery and privacy regression

Start independently in backend/tea/features/sharing/tests and share-specific gateway tests. Reserve the shared template before editing.

- [x] 1.1 Verify private defaults, explicit creation, note visibility, irreversible revocation, trash, restore and reissue with a member, another owner and an anonymous reader.
- [x] 1.2 Check the random token generator and unique grant constraint. Test public allowlisted fields, hidden notes and absence of owner identity on success and unavailable results.
- [x] 1.3 Add noindex for shared pages and public API responses. Verify no-store, no-referrer, browser headers, 404 handling and unchanged static cache behavior through the gateway.
- [x] 1.4 Test log redaction across application and gateway paths using synthetic markers. Verify no raw token, personal note or sensitive referrer reaches diagnostics.

## 2. Administrative withdrawal

After group 1 use the sharing service and a dedicated management command. Coordinate lock order and the recovery hook with retention.

- [x] 2.1 Restrict the command to a verified administrator and confirm only the identified grant revision. Verify denied callers disclose no state.
- [x] 2.2 Withdraw under lock and record the recovery event. Check stale, repeated, concurrent and replacement requests. Confirm the private record remains unchanged.
- [x] 2.3 Verify the owner-facing explanation through publish-legal-information. Test anonymous viewing and note exposure without automatic publication.

## 3. Strict reporting condition

Check this independently with the release owner. See the [operator decision and rehearsal](verification.md#operator-decision-for-item-814-on-28-december-2026). Delivery evidence is still required.

- [x] 3.1 Record the applicable basis or reason for omission in existing release evidence. Test that an unresolved classification stays pending.
- [x] 3.2 If required, verify the minimum reporting channel, receipt, decision, contact and notice behavior against the confirmed duty. Otherwise verify no reporting feature was added.

## 4. Combined verification

After groups 1–3 serialize schema checks with the other v2 operation owners. Keep catalog and owner workflows unchanged.

- [x] 4.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [x] 4.2 For v2 sharing and anonymous review, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for GET and conditional PATCH flows, changed media, 400/409/412/428 errors, 200 withdrawal, anonymous projections in both media and retired route denial. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.
- [x] 4.3 Run the sharing gateway journeys for fresh, migrated, revoked and anonymous access. Record effective headers and redacted outcomes.
