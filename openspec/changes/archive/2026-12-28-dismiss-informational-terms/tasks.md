# Tasks

## 1. Account policy and contract

Serialize the shared schema and migration before account consumers.

- [x] 1.1 Add member and version dismissal persistence, authenticated action, negotiated read, contract references, owner isolation, retries and stale or mandatory tests.
- [x] 1.2 Regenerate and check API types and validators against development. Check the account cases with npm run api:test and strict npm run api:verify, including real notice and dismissal requests.

## 2. Presentation

Complete shared work before the account view. Keep the tasting draft independent.

- [x] 2.1 Build the shared corner note and localized legal reader using design system controls. Add permanent typed examples.
- [x] 2.2 Integrate the typed account action, stable workspace, retry and mandatory states. Test navigation, state isolation and focus, including real desktop and phone layouts.

## 3. Verification

Verify the combined implementation before removing temporary stories.

- [x] 3.1 Compare the live B revision with permanent stories in English and Ukrainian. Check Czech, keyboard and phone behavior. Run backend verification and upgrade, design verification, affected gateway journeys, and repeat API validation and strict requests.
- [x] 3.2 Remove only this temporary story and helper, check the catalog and permanent stories, rerun design and frontend verification and record final evidence.

## Review and verification

Checked in the source checkout `/Users/Andrii/Code/Pet/tea-taster` and isolated copies at `cb294a9` with this change. The isolated checks include the updated wheel. They exclude independent navigation and deployment edits. No visual baselines changed.

### Account review

- The original failure was a page-local deferral. Navigating away discarded it. In `RegistrationGate`, the member workspace now stays mounted during discovery, reading and dismissal. Only registration and mandatory renewal use `Registration`. The existing account access exception stays in place.
- Readability and predictability. `TermsNotice` renders the controlled state. The user explicitly closes the update. A successful response hides it. Closing the reader restores focus and leaves the notice available. An unsuccessful save offers Retry.
- Cohesion and coupling. Accounts owns the request and retry. Shared legal controls own the versioned reader. The design system measures the occupied row. The tasting workspace has no access to agreement or identity decisions.
- TypeScript review. The typed command uses the generated request body and negotiated action. A discriminated prop union separates read recovery from dismissal. The member key and version key isolate responses. Reusing the same key across an account refresh preserves the reader and prevents a late read from undoing a dismissal. The gate test exercises offline retry, racing reads and account replacement.
- Reviewed the size warnings on the existing review flow and generated validators. The notice has a single controlled view and its layout observer cleans up on unmount. No architecture exceptions added.

### Django accounts.terms review

1. Responsibility. `TermsView` obtains the status through `queries.terms_state`. `DismissNoticeView` calls `services.dismiss_notice` to record a display preference. The two-login check preserved the earlier receipt including its timestamp.
2. Extension. `needs_acceptance` continues to use the published policy. A dismissal cannot satisfy renewal. `DismissalTests` checks the next informational release, mandatory renewal and a missing receipt.
3. Substitution. Plain and negotiated GET agree on status. The latter offers only the action appropriate to the state. Strict gateway requests verify a second POST returns the same 204 and the next GET offers no action.
4. Interface. A strict serializer accepts just the version. The authenticated request supplies the owner. Missing CSRF, unexpected fields and anonymous requests are denied. No owner identifier or public dismissal data is added.
5. Dependencies. The service calls the decision function independently of response rendering. It locks and verifies the active user and member session inside one atomic write. The stale version check precedes persistence. Tests confirm rejected writes leave no rows.
6. Reuse. Acceptance and dismissal share the locked member check and receipt policy. Acceptance remains explicit. The unique user and version pair prevents duplicate records. Erasure cascades.
7. Simplicity. Only informational decisions add one indexed existence query. The read has no writes. No change to acceptance storage, admin screens, public pages, permission checks or feature flags was needed. No new exceptions or unresolved findings.

### Evidence before prototype removal

- Compared `pages-prototypes-terms-update--b` revision 1 with `account-registration--notice` at 1440 × 900 and 390 × 844 in English and Ukrainian. The same note, action order and placement are preserved. Rendering differences were confined to the note. Czech, keyboard activation, Escape, focus return, accessible dismissal, link destinations, Save reachability and a scoped accessibility scan passed. A 320 × 568 Ukrainian check exposed a cramped selection panel. The shared grid now reserves room for controls on short screens. Rechecked live and saved views, with 88 px available for the Ukrainian controls.
- `python3 testing/backend/verify.py` and its explicit strict mode passed. Each covered 112 harness tests, 366 Django tests, 33 without historical adapters, 181 historical requests and 27 operations. No failed or skipped tests. `upgrade.py` confirmed both migration paths through 0020, existing records, an empty new table and read-only rollback.
- Generated and checked the OpenAPI contract using the development gateway. API tests checked 152 cases, 148 JSON validators and 22 strict transport tests. The real requests covered notice presentation, malformed input, CSRF, unsupported formats, stale version, dismissal, replay and the dismissed read. The live local schema also matched after applying only migration 0020.
- Through a disposable gateway, a phone login with a 1.0.0 receipt opened 1.0.2, kept a Lemon selection and dismissed once. An independent desktop login returned dismissed and the identical 1.0.0 receipt. No new acceptance request was sent.
- The combined account, history review, save and tracking gateway run passed all 28 journeys. The first run encountered a full Docker disk. Released the disposable stacks and selected unused Docker build cache entries for npm builds and dependency copies, then repeated the checks.
- Ran `npm run storybook` and `npm run verify:design` before cleanup. An intermittent desktop Ukrainian reference difference was isolated to one RGB level across a 6 px strip in the details panel. Preserved the failed captures and left references and thresholds unchanged.

### Cleanup

Verified the two sources against the approved copy and searched for references. Removed only `frontend/stories/TermsUpdatePrototype.stories.tsx` and `frontend/stories/TermsUpdatePrototype/notice.module.css`. The chosen screenshots remain under `preview/`. Other studies and helper files are independent.

### Permanent checks

- The refreshed catalog excludes the temporary ID. Reopened `account-registration--notice`, `account-registration--renewal`, `pages-review--terms-update` and `templates-terms-notice--update`, `--failed`, `--saving` and `--unavailable`. English and Ukrainian controls passed at 320 × 568 and 1440 × 900. Live tasting also passed at 390 × 844 in English, Ukrainian and Czech. No layout overflow or scoped accessibility violations were found on the chosen sizes.
- `npm run verify:design` passed again after cleanup. The catalog ran 454 Storybook checks. All 463 unit tests, 19 unchanged visual references, the production build and the route, story and test inventory checks passed. In the shared checkout, 17 targeted tests and TypeScript passed. The three locale files preserve additional navbar translations in the shared checkout. A guest smoke test there opened the tasting without a prompt.
- Repeated `npm run api:generate`, `npm run api:check`, `npm run api:test` and `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` after cleanup. Candidate `cb294a9f3ec08fba8cb019d083099c398f5c0d80` plus this change, before writing these results. Source `2266a69367a7271c172dd4ca3f47128293bfeb63d78dc17925e2f4657eca09d5`. Input `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9`. Unit passed. Live verification on 2026-12-28 at 18:49 UTC recorded 233 validated responses, 7 empty responses, 44 protocol cases and 210 retired route denials. Both notice reads and the dismissed read returned 200. Dismissal and replay returned 204. Invalid input returned 400, missing CSRF 403, unacceptable output 406, stale version 409 and unsupported input 415.
- Verified locally with synthetic identities, simulated provider login and Chromium. Production was unchanged.

- `npm run verify:frontend` passed by stage on the same source. The first run stopped at the intermittent Ukrainian board. Reran all boards, the build and the continuity checks successfully. A second full run timed out during the 390 px profile header hover comparison. It passed in the full design check and the original frontend catalog. The last targeted rerun passed both 390 px and 1440 px. No threshold, reference, timeout or test was changed to obtain a pass. Neither aggregate run completed uninterrupted.

### Integration verification

The final integration run resolved the earlier verification gap. On the terms branch merged in `ecd5abb`, `npm run verify:frontend` passed from start to finish, including 465 unit tests, 454 Storybook checks, all 19 unchanged visual references, the production build and continuity checks. The backend verifier passed 112 harness tests, 369 Django tests and 33 tests without historical adapters. No tests were skipped.

The strict API run for `2e294b11506e7d1d9ebe0f5c7d9d245a9bbf40ea` used source `f517493962fd704901e10b7bc0558e0f5484052eedf5f82de919ecf5854bf0eb` and input `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9`. The unit checks passed. The gateway verified 284 responses and 210 retired route denials. Initial dismissal and replay both returned 204. The next read returned 200 with the original receipt.

Merged the separate wheel copy edits in all three languages. On local main, the 17 focused gate and design system tests and all 37 OpenSpec checks passed. The archive retains all four selected screenshots.
