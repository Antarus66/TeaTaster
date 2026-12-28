# Cloudy Mountains integration checks

## Base and ownership

The local base was `e145240`. It included all fetched main commits and both archived prerequisites. The implementation uses migration 0021 after 0020_termsnoticedismissal. The account and sharing work retained its contracts. No shared flag key, consent rule, entitlement, token definition or release setting changed.

The seed now resolves the default after publishing eligible additions. A published custom default with a newly reserved key and incompatible edition stays stored. It triggers a conflict warning and the enabled Glazed Cup takes over as default. A deployment excluding Tea Room can use the new publication when all the other free choices were already hidden. Both settings were exercised along with 36 catalog, availability and publication tests. All 38 passed.

The populated upgrade preserved old sessions, the draft, results, grants, lifecycle states, receipt replay and read-only rollback across 341 catalog rows. On a fresh disposable catalog Glazed Cup remained publication 5, revision 3. Cloudy Mountains was publication 6, revision 4. Publication IDs are database values, never rendering constants.

## Schema and real requests

The initial regeneration, pair check, independent cases and strict verification ran on the development API and an isolated gateway. Candidate `b87c0c0` passed 308 checks. The expanded run on `fbec314` with the picker enabled passed 317 checks plus 210 retired-route denials. Generated files did not change. Both runs passed 152 schema cases and 22 strict transport tests. The schema input digest was `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9`. The expanded source digest was `7e6ac222a58dd202f7816dd8408508ddb0be591c620c8a66068b5578c1f9d702`.

The existing shell and tasting current wheel, pinned wheel, save and receipt types and the review and sharing detail and public envelopes remain the service boundaries. The validators check transport shape. The shared model checks the exact key, style, artwork, revision and tree semantics, including malformed combinations.

| Operation under /api/v2/ | Status and independent assertions |
| --- | --- |
| GET wheels/current/ | 200 for each of the four defaults, three previews, hidden and restored configurations. Missing current returns 404. |
| GET wheels/{id}/ | 200 for all stock editions, original Minimalist, the older read and disabled Cloudy Mountains. Missing publication returns 404. The two stock trees match, including IDs, order, labels and pigments. |
| POST tastings/ | 201 tracked and untracked, 200 exact retries, 409 changed content. Family, subgroup and a legacy-only Lychee each return 400. |
| GET tastings/{id}/ | 200 with the saved publication, picks and exact strengths, including after hiding. Another authenticated account gets 404. |
| GET and PATCH tastings/{id}/sharing/ | 200 for state, grant and revocation using the current proof. |
| GET public/tastings/{token}/ | 200 before and after the default change and hiding. Only revision and root appear inside wheel. No private edition, ID, notes or extra fields. After revocation the same link returns 404. |

The full machine report is generated locally by `npm run api:verify` at `frontend/test-results/api-contract.json`. It contains no session cookies, real tokens or request bodies.

## Integrated journeys

The five focused browser journeys passed together on `9c4e2b8` through the development gateway with a disposable administrator and test OAuth providers. The app retained production data handling and the tests used real database writes.

- Both tests in `browser/tasting/availability.spec.js` verified the separate admin preview, default changes, a hidden choice, the disabled picker, failed session recovery, a previously opened guest draft and a member saving an unavailable edition.
- `browser/tasting/intensity.spec.js` verified two infusions, untracked state, offline edits, guest claim, rejection, a lost response and replay of the exact Cloudy Mountains save body.
- The two cases in `browser/tasting/mountains.spec.js` checked switching both ways, four options, keyboard focus, touch, filtering, incompatible selections with Undo, saved and public review, both profile views, denial to another user, absence of private requests and revocation.
- The phone tray shows the current infusion only. Resizing back to desktop shows both strengths. The stored draft preserved both occurrences. The initial browser test expected both in the compact tray and was corrected to check both views.
- A separate hover run in `browser/profile/styles.spec.js` checked a single animated preview at a time. The production Tea Room restriction was exercised through Django's exclusion setting. The actual production deployment remains untouched.

## Combined candidate

The integration branch started at local main `e145240`. It also includes `42e9698` and `df2c4a1`, which changed the separate Mountain Fan mask and granted local preview behavior during the run. The latter was the cutoff for combined checks. The verified application tree is `6c2ff11`. A separate clean checkout at `3a6cff8` has the same tree for the full frontend command. No deployment, main branch write or catalog change outside the disposable databases was needed.

- The import checker mistook `from -96deg` in the fan's CSS gradient for a relative dependency. A new test reproduced that error. After limiting the keyword to composition declarations, all 12 graph tests passed, including URL and stylesheet references.
- The accessibility audit found a missing spoken word boundary under the split Dried fruit heading. Both arcs now retain the separating space. The focused accessibility check and the compact catalog story passed. The two-line drawing kept the same positions.
- The publication journey had asserted that only three free choices existed. It now checks the exact set of four keys, independently of the preview list. The legacy name and translation checks are unchanged.
- The existing local preview grant is distinct from a saved publication. The new `pages-tasting-wheels--cloudy-mountains-live-preview` example applies Brush wakes and returns to Cloudy Mountains. A separate local gateway run simulated a granted session, selected Lemon at strength 4 and temporarily applied Brush wakes. A real save and subsequent owner read returned Cloudy Mountains revision 4. Reopening review displayed the landscape and strength 4.
- The release decision, feature flag keys, account grant and production default are unchanged by this change. Publish the compatible readers before enabling the edition on an existing installation. Hide it in availability to roll back new selections while preserving historical reads.

## Visual comparison

The coordinator compared the permanent drawing in Storybook with a separate live copy of the selected study using Quiet's ink settings. At 1440 × 900 and 390 × 844, comparison used equal 836 px and 352 px SVG diameters respectively. The desktop and phone overviews matched the family, subgroup, label and gradient data in English, Ukrainian and Czech. Citrus inspection and the Lemon state kept the same painted well. All 44 subgroup angles and 136 detailed leaf angles matched the reference to six decimal places. The compact view deliberately delegates choices to the list.

All 685584 decoded RGBA bytes of the center cell matched the local production PNG. The decoded SHA-256 was `f7b56c3ae9cf301e0b260c351bebf0fd0d355a6655f021c8e9fd3623637a20fc`. No remote fetch is required. After blocking the network, inspection and picking still worked. With a failed image the paper stayed visible and targets remained usable. Browser subpixel placement, host paper, focus indicators, the production list and the draft tray account for visible differences outside the approved geometry. No visual baselines were regenerated.

## Completion checks

The populated `python3 testing/backend/upgrade.py` repeat passed with all 341 catalog rows. Both `python3 testing/backend/verify.py` and `python3 testing/backend/verify.py --strict` passed on the integrated backend with 112 harness tests, 379 application tests, 33 additional checks without historical adapters and no failures or skips. The first strict repeat reported one mixed-version correction failure. The exact case, all four contention cases and then the full strict run passed unchanged. An intervening Docker run timed out. No database or test limit changed. The seven design decisions are in [verification.md](verification.md#catalog-implementation-review).

The completion runs of `npm run api:check`, `npm run api:test` and `npm run api:verify` passed on `52003c8` with the picker off, and again on `ce276ba` with the picker on. Each strict report covered the operations above with 317 real checks and 210 retired-route denials. There were 152 schema cases and 22 strict transport tests. The schema digest remained unchanged. The final source digest was `e06b32843018f9e6496eda13b8434e7f3b2a621969960debed62ffd73c2c96c1`. No client regeneration diff was needed.

## Frontend acceptance

The production stories ran in the local development catalog. The initial `npm run verify:design` on the combined drawing passed 539 unit tests, 525 offline Storybook checks including accessibility and 19 visual boards. The coordinated `npm run verify:frontend` on the same application tree passed the production build, formatting, lint, type checking, 41 architecture tests and all coverage checks. The architecture scan reported 158 advisory warnings and no errors. After cold starts of the formatting test timed out, Node preloaded the existing Next ESLint package for the architecture process. No test, assertion, timeout or baseline was relaxed.

The earlier gateway run found that the switch test could advance before recording the first strength. Commit `c37c42d` now waits for the infusion number, first strength and second infusion number separately. That case passed three consecutive runs and the full subsequent run. The same application sources were used throughout.

On the final `npm run verify:journeys` invocation, 153 of 156 passed in the full run. Sign-in cancellation, blocked local cleanup after sign-out and the full-height infusion control layout timed out. Playwright's `--last-failed` repeated exactly these three on the same gateway. All three passed unchanged. The two unmodified reports were checked against the discovered suite and the repository's 100 required browser identities using the continuity comparison functions. Together they covered all 156, with no outstanding failure, skip or missing case. The first command exited nonzero and the retry was separate. The Cloudy Mountains journeys, both administrator cases and historic publication passed in the full run.
