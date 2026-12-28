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
- [x] 2.5 For account reads, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for details, optional fields, empty and populated exports and authorization denials. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.

## 3. Erasure transaction

After group 2 require the tested retention journal, terms cleanup and provider proof. Own account deletion and transaction tests. Coordinate trash and sharing lock paths.

- [x] 3.1 Implement DELETE /api/v2/account/ with CSRF, explicit confirmation and recent same-identity proof. Test missing confirmation, wrong identity, stale sessions and a single empty 204 completion, removal of PurgedReceipt rows and invalidation of session controls.
- [x] 3.2 Serialize account changes and remove dependent observations, trashed and active tastings, archived and active teas, receipts and provider records. Check PROTECT order, rollback and isolation of a second owner.
- [x] 3.3 Revoke active grants and server sessions on every device. Test concurrent save, public access, delayed callbacks, cross-tab expiry and login after deletion.
- [x] 3.4 Record erasure in the independent recovery process. Verify an older isolated restore cannot reintroduce the account, its grants or sessions.
- [x] 3.5 For account deletion, run `npm run api:generate` and `npm run api:check` from `frontend/` against the updated development gateway. Verify the schema and validator pair together. Run `npm run api:test` and strict `npm run api:verify` for DELETE success, empty response, CSRF, stale proof, invalid confirmation and repeated attempts. Record real responses by variant during implementation and again before completion. Block sign-off on missing or failed coverage.

### Account rights review

Account data owns the authenticated reads and erasure in
`backend/tea/features/accounts/data/`. The feature calls the existing identity
proof, terms receipt, tasting lock and retention journal operations. Its query
module reads only the owner’s rows. The account services use generated
operation types and shared HTTP navigation. Session, draft and terms UI remain
separate. No migration or catalog change is needed.

- The read, export encoder and erasure transaction have separate reasons to
  change. The Django tests exercise each through the v2 route.
- The provider service owns proof lifetime and identity binding. Verification
  is a POST and never triggers deletion. A second verification invalidates
  the first confirmation.
- The direct and negotiated export tests compare the same data. The browser
  must save just the validated data and release the object URL.
- Explicit portable fields exclude grant tokens, credentials and fingerprints.
  The owner, grant and session tests cover another member and multiple devices.
- The domain service receives verification and rendering functions. It has no
  dependency on HTTP or front-end state.
- Saves and erasure share the owner lock. Erasure then locks teas, tastings
  and grants in primary key order. Rollback restores the single-use proof.
  Restore replay removes the full account by immutable identity.
- One repeatable-read transaction and a bounded private buffer avoid permanent
  export copies. The concurrent snapshot test saves while the read is open.

The account service has one function per negotiated operation for readability.
Operation-specific return types and strict action inputs make effects
predictable. The account feature owns fields and identity checks for cohesion.
Shared transport alone tracks observed controls and rejects stale generations,
limiting coupling. Generated types stay in the feature types directory.
The new backend data package has six files. The frontend verification harness
checks the direct-file limit. Browser integration, visual review and the shared
prototype review belong to the combined UI check.

### Account API verification

The development gateway on port 8461 passed `npm run api:generate` and
`npm run api:check`. The pair input SHA-256 was
`cfc4a14f886c6743237a7f3dd36287c91c1bf67b76e68224202dd1b745ed86d8`.
Both strict disposable runs passed 258 real requests, 210 retirement denials,
146 response cases, 143 JSON validators and 22 transport tests.

| Candidate | Working source SHA-256 |
| --- | --- |
| 8809afb during implementation | `a433970eddbfd8343b54c0bf7120eb28ebbf360232d4227c14de9960cf482223` |
| 1eaad60 before integration | `ace9e6003484c413dccd23f2539fa49c5ed89c4682f3b9fde55c3e37b864873a` |

| Resource | Checked through the gateway in both runs |
| --- | --- |
| GET /api/v2/account/ | 200 plain and negotiated, nullable email, receipt, protected status, owner, provider, verification forms, HEAD, 403 guest, 406 media, 503 missing identity |
| GET /api/v2/account/export/ | 200 empty and populated, archived teas and purge receipts, direct attachment and matching negotiated data, HEAD, 403 absent proof, 406 media, 503 missing identity |
| DELETE /api/v2/account/ | 204 empty, 400 false confirmation, 403 stale proof, CSRF and repeat, 406 media, 415 body type, 503 missing identity, guest session and registration with a new identity |

Eight Django tests also passed with active and trashed rows, private notes,
picks, missing receipt, verified email, staff denial, concurrent save and
snapshot, rollback, restore and other-owner isolation. The account and HTTP
suites passed 62 tests. Type checking and the architecture harness passed.
Generated validator length and the panel action sequence triggered advisory
size warnings. Keep the generated pair together and the dialog and pending
states owned by the account panel. Follow-up 44bd800 only applied whitespace
and braces. Repeat the strict gate on the integrated UI before final sign-off.

## 4. One-page account experience

After group 1 build /account against deterministic fixtures. Connect live controls only after groups 2 and 3.

- [x] 4.1 Render the signed-in details, download action and deletion section in the selected order. Test direct access, missing data, long names, guest redirects and changing accounts.
- [x] 4.2 Expose the monitored route for access, portability, correction, erasure, restriction and objection. Verify the route remains usable during a required terms update.
- [x] 4.3 Handle export progress, verified download, error and retry. Confirm double clicks cannot issue overlapping requests or leak object URLs.
- [x] 4.4 Connect cancellation, reauthentication, final confirmation and completion. Verify no deletion occurs on redirect or Escape. Check return to guest state, local draft instructions and locked saves.

## 5. Verification and prototype retention

After group 4 integrate the three selected UI changes. Record one comparison and retention decision for all three changes.

- [x] 5.1 Run `python3 testing/backend/verify.py` from the repository root. Record migration, ownership, access, compatibility and scenario evidence. Identify any missing cases or skips before sign-off.
- [x] 5.2 Verify the permanent stories in `npm run storybook` against the selected A revision 1 screenshots. Cover focus, errors, empty states and long labels at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech.
- [x] 5.3 Run `npm run verify:design`, `npm run verify:frontend` and the affected gateway journeys from `frontend/`. Inspect visual differences and record reviewed outcomes. Never replace references only to clear a failure.
- [x] 5.4 Record owner, changed paths, boundaries, readability, predictability, cohesion, coupling, TypeScript decisions, command outcomes and gaps in the feature review. Check the seven-file rule and confirm unrelated resources remain unchanged.
- [x] 5.5 Compare the permanent legal, registration and account stories with the approved captures. Record the story IDs, source checkout, comparison results and outstanding differences.
- [x] 5.6 Confirm that the Launch story and both fixtures remain tracked under the existing story ID. Record the [shared retention decision](#prototype-ownership) for all three changes.

## Shared comparison and file review, 27 December 2026

The coordinator checked the selected One page study, revision 1,
`pages-prototypes-launch--a`, in the running Storybook on port 6069.
The design recorded the original checkout at
`/Users/Andrii/Code/Pet/tea-taster` on `e1c6671`. Its three study files are
now tracked at `d48bb5f` with no local edits. Their contents match the
integration checkout at `/Users/Andrii/Code/Pet/tea-launch-9apply/integration`.
No change was made to the original checkout.

The live study passed six comparisons at 1440 × 900 and 390 × 844 in English,
Ukrainian and Czech. The reviewer opened the drawer, cancelled deletion,
signed out, read a notice, confirmed that registration started unchecked
and joined. The permanent stories passed 178 renders with no horizontal
overflow. Two dedicated notice fixtures intentionally fix the language.
The gateway checked all twelve document and language combinations.

| Production story prefix | Verified IDs after the prefix |
| --- | --- |
| `pages-member-drawer--` | member, missing, guest, pending, failure, checking |
| `pages-account--` | member, missing, long, offline, verification, verified-export, verified-delete, unavailable, staff, loading, failure, pending, deleted |
| `account-registration--` | unchecked, checked, stale, unavailable, submitted, renewal, notice |
| `pages-notices--` | operator, privacy, terms, cookies, unavailable |

Compared with the approved captures, the drawer keeps Account third, below
My teas. Local drafts and the legal links remain reachable. The standalone
account story isolates the three panels. The real route uses the shared
header. The small reader summary becomes a scrollable full document. The
contact section expands to explain all six rights. Export and deletion have
separate verification steps. Cancel receives initial focus. Escape returns
focus to the opening button or link. Reading a notice preserves the choice.

The integration checks at `f5f03c0` passed 384 unit cases, 364 Storybook
cases, 19 visual boards and 128 gateway cases. The original drawer pixels
remain available alongside the reviewed member board. See the
[account review](frontend-review.md) for the six accessibility scans and
[combined evidence](../../verify-public-launch-readiness/verification.md) for
the repeated checks. The account route remained usable during renewal.
On 28 December 2026 the sole reader confirmed phone alerts, prompt triage
and twice-weekly backup checks as the operating plan. Device settings were
not inspected. A synthetic request arrived at privacy@teawheel.com. The
reply reached the test inbox with SPF, DKIM and DMARC passing. The follow-up
arrived in the same mailbox. No forwarding or filter changes were needed.
An isolated gateway at 41ff99f with the approved profile passed three checks:
guest redirect, all twelve anonymous documents and the exact privacy mailto
plus sign-out while a terms update was required. Recheck at release.

### Prototype ownership

The repository subsequently committed all 28 studies in `c107b2b` and
requires their original IDs to survive implementation. The
[live catalog](../../../../frontend/stories/README.md#live-prototypes), the
[design library](../../../../design-handoff/prototypes/README.md) and the
continuity inventory still depend on this study. Its three sources are
`frontend/stories/LaunchPrototype.stories.tsx`,
`frontend/stories/LaunchPrototype/words.ts` and
`frontend/stories/LaunchPrototype/review.module.css`.
They are tracked catalog assets. There are no extra untracked launch studies.
Retain these files and the original continuity check. The new checks add
all five routes, three shared exports and 39 permanent story IDs. No
temporary source was copied into the application bundle. The user chose to keep A · One page for upcoming design changes.
This supersedes the original removal task. Revisit removal only if the user
changes that decision and the catalog requirements are reviewed.
