# Tasks

## 1. Shared navigation and layouts

After publish-legal-information releases Header and the common layout, own the third row, /account and account-specific compositions. Isolate work from the receipt writer.

- [x] 1.1 Extend NavigationItem for a member initial with a safe fallback. Verify existing icons and new current-state styling in typed stories. Check a missing name and keyboard focus.
- [x] 1.2 Compose the account sections, status messages and destructive confirmation with shared tokens and controls. Verify the component API, phone reflow and all required states before page work.
- [x] 1.3 Insert Account after My teas, retain Local drafts and preserve profile and language actions. Verify the three destinations, unresolved session, guest and Escape behavior. Update the two-row browser expectation through visual review.

## 2. Details and export

Own backend/tea/features/accounts/data and account services. Use the verified receipt reader, recent proof and the next serialized API slot. Preserve plain session fields. Extend the negotiated controls for eligible members.

- [x] 2.1 Implement GET /api/v2/account/ with verified owner fields and nullable values. Register member discovery and guarded export and deletion relations in the shared client before connecting the UI. Test a new owner, unavailable email, absent receipt and a cross-account attempt.
- [x] 2.2 Implement GET /api/v2/account/export/ with recent identity proof. Verify direct and negotiated download parity without controls. Validate a complete JSON snapshot with multiple teas, trash, notes, assignments, empty collections and grant metadata.
- [x] 2.3 Test attachment headers, consistent reads, private caching, expired proof, failed exports and cleanup. Check the output for credentials, raw links and other users’ records.
- [x] 2.4 Add generated aliases, explicit service return types and independent examples for both GET operations. Verify invalid responses fail runtime checks.
- [ ] 2.5 For account reads, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for details, optional fields, empty and populated exports and authorization denials. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.

## 3. Erasure transaction

After group 2 require the tested retention journal, terms cleanup and provider proof. Own account deletion and transaction tests. Coordinate trash and sharing lock paths.

- [x] 3.1 Implement DELETE /api/v2/account/ with CSRF, explicit confirmation and recent same-identity proof. Test missing confirmation, wrong identity, stale sessions and a single empty 204 completion, removal of PurgedReceipt rows and invalidation of session controls.
- [x] 3.2 Serialize account changes and remove dependent observations, trashed and active tastings, archived and active teas, receipts and provider records. Check PROTECT order, rollback and isolation of a second owner.
- [ ] 3.3 Revoke active grants and server sessions on every device. Test concurrent save, public access, delayed callbacks, cross-tab expiry and login after deletion.
- [x] 3.4 Record erasure in the independent recovery process. Verify an older isolated restore cannot reintroduce the account, its grants or sessions.
- [ ] 3.5 For account deletion, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for DELETE success, empty response, CSRF, stale proof, invalid confirmation and repeated attempts. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.

## 4. One-page account experience

After group 1 build /account against deterministic fixtures. Connect live controls only after groups 2 and 3.

- [ ] 4.1 Render the signed-in details, download action and deletion section in the selected order. Test direct access, missing data, long names, guest redirects and changing accounts.
- [ ] 4.2 Expose the monitored route for access, portability, correction, erasure, restriction and objection. Verify the route remains usable during a required terms update.
- [ ] 4.3 Handle export progress, verified download, error and retry. Confirm double clicks cannot issue overlapping requests or leak object URLs.
- [ ] 4.4 Connect cancellation, reauthentication, final confirmation and completion. Verify no deletion occurs on redirect or Escape. Check return to guest state, local draft instructions and locked saves.

## 5. Verification and prototype retirement

After group 4 integrate the three selected UI changes. Only the coordinator may perform the final cleanup after all comparisons pass.

- [ ] 5.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [ ] 5.2 Verify the permanent stories in `npm run storybook` against the selected A revision 1 screenshots. Cover focus, errors, empty states and long labels at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech.
- [ ] 5.3 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys from `frontend/`. Inspect visual differences and record reviewed outcomes. Never replace references only to clear a failure.
- [ ] 5.4 Record owner, changed paths, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, command outcomes and gaps in the feature review. Check the seven-file rule and confirm unrelated resources remain unchanged.
- [ ] 5.5 Compare the permanent legal, registration and account stories with the approved captures. Record the story IDs, source checkout, comparison results and outstanding differences.
- [ ] 5.6 Remove only the verified temporary LaunchPrototype story, words.ts and review.module.css documented in design.md. Check the original checkout and preserve unrelated edits. Rebuild and recheck the catalog, permanent stories and affected journeys. Record one shared cleanup result for all three changes.
