# Tasks

## 1. Owner grants and public results

Start independently in backend/tea, API contracts and architecture documentation. Reserve shared browser fixtures for group 5.

- [x] 1.1 Define owner state, issue, consent and revoke contracts. Verify schema fixtures cover no grant, active grant, stale revision, absence of notes and legacy POST clients.
- [x] 1.2 Migrate existing grants with consent off and discard grants for trashed tastings. Test migration from active and trashed rows and confirm active paths are stable.
- [x] 1.3 Implement owner authorization, CSRF, revision checks and atomic issue, update, revoke and trash. Test non-owners, duplicate requests, stale changes, restore, purge and interleaved writes on PostgreSQL.
- [x] 1.4 Restrict public serialization and document changed access in architecture and API guidance. Verify anonymous allowlists, opt-in and withdrawal, equivalent unavailable responses, cache headers and sanitized logs against the documented examples.

## 2. Local recovery

Start independently in frontend draft storage and session handling. Use storage fixtures isolated from group 1.

- [x] 2.1 Migrate revisioned local data and enforce 30 days since creation or last persisted edit. Test legacy recovery, read-only visits, exact cutoff, offline edits and failed writes with a controlled clock.
- [x] 2.2 Provide scoped removal and preference operations. Test pending saves, queued writes, stale tabs, newer revisions and removal failures without losing the retry payload.
- [x] 2.3 Integrate successful sign-out cleanup and update README local recovery guidance. Verify default retention, opt-in, failed logout, blocked storage, guest transfer and account switches against that guidance.

## 3. Response headers

Start local policy tests independently. Serialize gateway and runbook edits with harden-production-deployment, preserving its ingress policy and pending tasks.

- [x] 3.1 Apply enforced framing, MIME and referrer rules across gateway locations. Verify ordinary, share, redirect and error responses through the local production gateway, including duplicate headers, share cache protections and static asset caching.
- [x] 3.2 Add report-only resource restrictions. Exercise a production build locally for hydration, Emotion, images, fonts, canvas, sign-in adapters and public results. Record sanitized violations and verify diagnostics omit tokens and personal data.
- [x] 3.3 Document source exceptions, host verification, enforcement criteria and rollback. Demonstrate locally that reverting the wider policy preserves the enforced baseline. Leave intended-host and live provider checks pending.

## 4. Shared controls

Start independently in the design system and its stories. Complete this group before integrating the drawer.

- [x] 4.1 Verify ArchiveDrawer, actions, checkbox, read-only input and shared tokens against B revision 1. Extend shared controls first if needed, add typed stories for any extension and run npm run tokens for token edits. Check scroll, focus and keyboard dismissal at phone and desktop sizes.

## 5. Privacy drawer and browser journeys

After groups 1, 2 and 4, integrate owner review, draft navigation, public review, translations and shared browser fixtures in one pass.

- [x] 5.1 Compose the selected Privacy drawer and draft-only entry using production controls. Add permanent typed stories and inspect both locales for active, private, empty, pending, confirmation, error and retry states. Verify keyboard focus after confirmation and Escape.
- [x] 5.2 Connect sharing and update owner guidance. Test no issue on open, note consent, clipboard failure, cancellation, revoke, trash, restore and reissue. Verify anonymous focus and history revalidation remove withdrawn content and never touch private storage.
- [x] 5.3 Connect draft status, clear and sign-out options. Test no saved result, shared browser warning, failed cleanup, pending save disclosure, account isolation and offline recovery in browser journeys.

## 6. Integration and handoff

After groups 3 and 5, use one checkout for combined verification and prototype removal.

- [x] 6.1 Run backend regression tests and integrated browser journeys against the local production gateway. Record evidence for findings 4, 5 and 7 in the security report and fix plan, distinguishing local results from pending staging and CSP enforcement.
- [x] 6.2 From frontend run npm run storybook and npm run verify:design. Compare permanent stories with pages-prototypes-privacy--b and the saved screenshots at 390 and 1440 px in English and Ukrainian. Resolve unintended differences using the verification guide.
- [x] 6.3 After parity passes, remove only frontend/stories/PrivacyPrototype.stories.tsx and its inline helpers. Verify the temporary ID is absent, permanent stories remain and npm run verify:design still passes. Record results and validate this change strictly.

## Verification notes

In /Users/Andrii/Code/Pet/tea-taster, compared pages-prototypes-privacy--b revision 1 live and in the recorded screenshots with pages-privacy--active. At 390 × 844 and 1440 × 900 in English and Ukrainian the order, controls, theme, confirmation and scrolling matched. Production adds an explicit trash warning and uses the current origin for the URL. Keyboard dismissal, cancellation, focus restoration, note visibility, reissue and draft controls passed. Checked all seven permanent states and the existing Pages / History / Bin confirmation in both locales at both sizes.

Reviewed the candidate images before updating references 3, 4 and 8. Only the Local drafts navigation entry and Privacy action changed. The pre-removal design run passed lint, types, 144 unit tests, 274 Storybook checks and 19 board comparisons. After verifying ownership and references, removed frontend/stories/PrivacyPrototype.stories.tsx and its inline helpers. Shared fixtures and the approved screenshots remain.

Both the refreshed live catalog and the static build omitted the prototype ID. Reopened all seven permanent stories under pages-privacy-- with suffixes active, notes-visible, private-and-empty, pending-save, loading, retry and guest-draft at both sizes in both languages. Revocation, copy controls, reissue, consent, confirmation focus and draft removal remained available. The final npm run verify:design passed lint, types, 144 unit tests, 273 Storybook checks and 19 board comparisons. See the [verification record](verification.md) for backend, browser, policy and rollout details.
