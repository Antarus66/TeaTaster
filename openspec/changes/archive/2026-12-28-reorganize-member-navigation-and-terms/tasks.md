# Tasks

## 1. Shared presentation and copy

Start here against the existing legal reader and theme. Serialize shared exports, styles, locale files and catalog inventory with the owners in the [proposal](proposal.md). Use the [approved captures](design.md#approved-reference) throughout.

- [x] 1.1 Reuse the existing atoms and panel in a shared responsive spread. Add a feathered presentation to the existing terraces landscape. Document the API and verify typed stories for the default and new treatments at 1440, 390 and 320 px, including a sharp center and four soft edges.
- [x] 1.2 Add compact footer and panel layouts to LegalLinks and expose the existing attribution separately. Update Templates/Legal and its tests. Check all four link targets, version and language, keyboard dismissal, restored focus and unchanged default sign-in and public footers.
- [x] 1.3 Prepare shared navigation states, separators and focus styling. Add English, Ukrainian and Czech labels and accessible names. Confirm menu and spread stories wrap with 44 px targets at 200% zoom. Document variants in Components.md and, if tokens change, run `npm run tokens` and verify the generated CSS and Foundations.
- [x] 1.4 Inspect these examples with `npm run storybook` from `frontend/` on Node 24. Verify component interactions, accessible names and existing consumers with focused tests and `npm run verify:code` before screen work.

## 2. Shared draft and review behavior

After group 1, the sharing and draft work in 2.1 and the account work in 2.2 can proceed independently. Coordinate Privacy with `complete-sharing-privacy` and review state with `dismiss-informational-terms`. Finish these contracts before composing screens.

- [x] 2.1 Extract the typed local controls from PrivacyDrawer into a colocated sharing unit and public export. Connect existing tasting storage and recovery callbacks through the shell. Test owner and revision changes, preference errors, confirmation, busy state, cancellation and focus. Update Pages/Privacy and verify saved-result grants and pending draft protection still work.
- [x] 2.2 Expose account-owned review state and an explicit reopen action above route changes. Test initial discovery, no offered review, registration, deferral across client navigation, an account or version change, stale and late responses, retry and current or informational decisions. Verify no consent or dismissal is written by navigation.
- [x] 2.3 Define the typed Save decision at the page boundary and exercise proceed, review and waiting outcomes with unit tests. Verify the feature import boundaries and seven-file limit with `npm run verify:architecture`. Record the callback contracts and ownership in the feature or architecture documentation.

## 3. Settings and navigation

After group 2, this group owns Settings, shell routing, Header, ProfileMenu and menu journeys. Group 4 can work independently on the full review component. Give this group sole ownership of Layout and pass its finished route handling to group 5.

- [x] 3.1 Add the thin `/settings` entry and shell view with direct browser controls and Back to tasting or Home. Wire the offline fallback and account/settings access during renewal. Add permanent Pages/Settings stories and tests for guests, members, loading, empty, eligible, pending and failed states. Verify a direct load, reload and return preserve the same draft.
- [x] 3.2 Move Account and Settings to Profile above the divided Sign out action. Keep the admin-only destination first for administrators. Update Pages/History Profile and Pages/Member Drawer. Test arrow order, active route, long identity, missing email, role changes, Escape, sign-out and private access through `browser/account/app.spec.js` and `member/management.spec.js`.
- [x] 3.3 Remove member Account and the global Local drafts trigger from Header. Keep two member rows and add guest Settings after Start. Put the compact legal group at the bottom. Update Pages/History Drawer and guest, pending and failed stories. Test scroll, safe area, nested reader focus, backdrop, keyboard and touch in the notices, responsive and phone journeys.
- [x] 3.4 Update `browser/account/drafts.spec.js` and the saved-result privacy journeys. Disconnect before the first Settings visit from both home and tasting. Verify cancel, clear, retry, no first-save prerequisite, retained pending payload, successful and failed logout, owner isolation and agreement-independent draft access.
- [x] 3.5 Update root README directions for both Settings paths and saved-result Privacy. Coordinate the localized Profile → Account selector in `testing/deployment/free-journey.cjs` with `verify-public-launch-readiness`. Verify the script syntax and exercise the same selector through the disposable local gateway. Keep direct Account, export and separate deletion confirmation checks.

## 4. Full review panel

After group 2, work in account Registration and its dedicated stories and tests. Leave shared routing, submission and integrated registration journeys to groups 3 and 5.

- [x] 4.1 Compose the approved spread with the version and explanation on the left. Render one localized link group, then the wide landscape, then the applicable controls. Retain one attribution. Verify registration, renewal and Close-only stories against desktop and phone references with no duplicate image or links.
- [x] 4.2 Cover unchecked, checked, submitting, submitted, cancelling, stale and unavailable states in Account/Registration. Test correct primary and secondary actions, reader return, locale reset, disabled duplicate actions and recovery. Confirm only a verified affirmative action reaches acceptance and Close cannot record consent or dismiss another notification.

## 5. Return to review and explicit saving

Wait for groups 3 and 4. Integrate the account gate and Account page first, then the tasting route and submission path. Serialize shared session changes and registration journeys with the informational notice owner.

- [x] 5.1 Remove the deferred workspace button and its reserved space. Keep existing rights accessible and add the contextual return action above the one-page Account panel. Update Pages/Account and RegistrationGate tests. Verify defer → Account → review, guest cancellation, Settings access, sign-out and return to existing work or Home.
- [x] 5.2 Pass the guard through `new-degustation`, LiveWorkspace and Save into `useSaveSubmission` before locking or sending. Test valid Save and Retry after deferral, offline and invalid input, unchanged pending bytes, no automatic submission after agreement and exactly one write on the next explicit save. Keep existing session and conflict errors distinct.
- [x] 5.3 Update Pages/Live tasting and the registration, notices and tasting save journeys. Verify a draft with tea, infusions, picks and typed notes survives both return paths. Exercise current and informational states, stale 409, missing document, retry, account changes and session refresh. Check for no duplicate prompt, fabricated receipt or lost edit. Document the recovery paths and explicit Save in the user guide.

## 6. Combined verification and prototype removal

See the [comparison, removed paths and permanent Storybook IDs](verification.md#merge-and-prototype-cleanup) from the owning checkout at `/Users/Andrii/Code/Pet/tea-taster`. The live catalog lost only `pages-prototypes-menu-and-terms--a`. Reopened `pages-history--profile`, `pages-history--drawer`, `pages-settings--member`, `pages-account--review-terms`, `pages-live-tasting--deferred-terms`, `account-registration--renewal`, `account-registration--notice` and `pages-member-drawer--administrator`. Design passed 500 catalog checks and 19 boards. Frontend passed all stages after rerunning the board stage and remaining build checks. All 93 gateway journeys passed.

Start after group 5. One owner reviews the integrated catalog, routes and verification inventory. Keep the selected prototype available through comparison and all pre-cleanup checks.

- [x] 6.1 Inspect the permanent stories with `npm run storybook`. Compare with revision 1 and the saved screenshots in English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. Record story IDs, accessibility, focus, touch, zoom, short-screen scrolling and any differences.
- [x] 6.2 Follow `frontend/verification/README.md`. Build Storybook and run `TEA_CANDIDATES=1 npm run test:boards`. Review boards 3 and 7 against the selection and previous references on supported hosts. Retain prior evidence and document any intentional changes to references, route and story inventory and hashes. Verify with a normal board comparison. Never refresh unrelated baselines.
- [x] 6.3 Run `npm run verify:design` and `npm run verify:frontend` from `frontend/`. Against the disposable mock-OAuth gateway run `npm run browser -- browser/account browser/history/share.spec.js browser/tasting/save.spec.js browser/visual/responsive.spec.js browser/visual/phone.spec.js`. Record owner, boundaries, four quality decisions, TypeScript review, commands, results, skips and gaps.
- [x] 6.4 After permanent coverage and checks pass, verify exclusive ownership and references, then remove only `frontend/stories/MenuAndTermsPrototype.stories.tsx` and the five exclusive helpers listed in [design](design.md#approved-reference). Rebuild and recheck the catalog for absence of the temporary ID, presence of the permanent stories and intact shared fixtures and other studies. Rerun design, frontend and affected gateway checks and record final evidence.
