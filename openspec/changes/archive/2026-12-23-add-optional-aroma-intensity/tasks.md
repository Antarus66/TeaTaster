# Tasks

## 1. Shared controls and translations

Groups 1 and 2 can start immediately. Group 1 owns `frontend/design-system/`, its public exports, both locale files, shared control tests and component stories. Publish the strength type first so group 3 can proceed during component work.

- [x] 1.1 Export the `Intensity` union in `contracts.ts` and add type tests for values 1–5, invalid values and absence. Run `npm run typecheck` from `frontend/`.
- [x] 1.2 Extend `FlavorChip` and shared chip layout for the S2 corner circle, clearance and localized live and read-only names in [atomic-components](specs/atomic-components/spec.md). Test one removal target, inert digits, wrapped labels and unchanged history and filter variants in `atomic.test.jsx` and `atomic-types.ts`.
- [x] 1.3 Compose and export `IntensitySlider` using the shared range input, surface and caption. Add the [approved phrases](design.md#share-the-chip-and-slider-before-connecting-screens), hint and accessible names to `en.json` and `ua.json`. Test all six thumb positions, stable caption layout, keyboard focus, preview, commit, cancellation, same-value selection, zero reset and no form submission.
- [x] 1.4 Document the API in `Components.md` and add typed production stories in `Molecules.stories.tsx` and each affected component story. Inspect both locales on desktop and phone using `npm run storybook`. Verify all five digits, the plain unset state, mixed lists, focus, long text, the 44 px slider touch area, chip targets and S2 colors. Reuse existing tokens. If token definitions change, run `npm run tokens`, include generated CSS and verify the updated Foundations overview.

## 2. Database and observation API

Group 2 owns `backend/tea/`, the migration, API schema examples and backend tests. It can use the [group contract](design.md#keep-the-wire-contract-additive) independently of both client groups.

- [x] 2.1 Add nullable `Pick.intensity` and a 1–5 database constraint after `0007_sharelink`. Migrate a disposable PostgreSQL database with existing picks, confirm nulls, test range enforcement and run `python manage.py makemigrations --check --dry-run`.
- [x] 2.2 Validate optional observation maps against group membership and outer leaves of the pinned wheel before creating tea or tasting rows. Add `test_tastings.py` cases for every [invalid map](specs/tasting-storage/spec.md), UUID collisions, older wheels, literal zero rejection, empty and omitted maps, and atomic rejection.
- [x] 2.3 Persist values in the existing bulk insert and serialize populated maps through `GroupData`. Verify tracked and session round trips, an unchanged receipt on exact retry, a conflict on changed strength and immutable observations through PATCH.
- [x] 2.4 Document the optional field in the API schema and inspect `/api/v1/schema/` for save, detail and correction shapes. Run tasting, sharing and history tests for repeated IDs, old records, [public availability and privacy](specs/tasting-sharing/spec.md), trash, restore, deletion and unchanged distinct-choice cards.

## 3. Draft persistence and submission

Group 3 starts after 1.1 and can run alongside the remaining shared controls and API work. It owns `models/drafts.ts`, `Drafts.tsx`, `Tracking.tsx`, `Metadata.tsx`, `Save.tsx` and their focused tests. Screen wiring stays with group 4.

- [x] 3.1 Implement and document the schema 3 draft shape and loader. Test schemas 1 and 2, valid active and hidden values, malformed maps, pinned IDs, ownership and untouched pending bodies in `drafts.test.js`.
- [x] 3.2 Implement atomic set, change, clear and toggle helpers. Test numbered and session values, last removal, re-add, assignment confirmation, discards and cancellation against [infusion-selection](specs/infusion-selection/spec.md) in draft and `Tracking.test.jsx` cases.
- [x] 3.3 Integrate with queued revision-checked edits and assignment confirmation. Exercise [draft recovery](specs/tasting-drafts/spec.md) with offline resume, failed storage, stale writes, guest transfer, sign-out, fresh drafts and Taste again. Confirm the pick and its strength survive or disappear together.
- [x] 3.4 Project only explicitly rated picks in visible groups from `submission` and preserve metadata-only corrections. Test the design example, tracking changes, omissions after resetting to 0, pending locks, exact old and new retries and rejected-save recovery in metadata and draft tests.

## 4. Live wheel and selections

Group 4 waits for groups 1 and 3. It owns the live page, `AromaCircle`, `AromaList`, `models/groups.ts`, live fixtures, live page stories and selection tests. It can run alongside group 5 against local data.

- [x] 4.1 Wire the [live wheel interaction](specs/aroma-tasting-layout/spec.md) on editable outer leaves only. Test immediate click, tap, Enter and Space, 350 ms hold, slide across sectors, release in place, direct tap and drag, repeating a level without clearing it, 0 to reset, focused digit shortcuts and unchanged inner, home and locked wheels.
- [x] 4.2 Position the shared slider within the viewport and guard pointer capture, event cleanup and stale draft or infusion context. Test drag away, Escape, outside press, pointer cancellation, resize, unmount and a subsequent ordinary tap without a stray toggle or focus loss.
- [x] 4.3 Render the localized hint and per-occurrence chips in the tray. Extend group and tray tests for mixed strengths, sorting, phone disclosure, removal, empty guidance, visible focus and retained wheel highlights.
- [x] 4.4 Add typed permanent `Selections` and `LiveTasting` stories using production components and deterministic fixtures. Exercise both locales, touch, keyboard, busy and error states, dense wrapping and near-edge gestures at 1440 × 900, 390 × 844 and 320 × 568. Verify the wheel stays fitted and Save remains reachable.
- [x] 4.5 Extend live browser coverage in `frontend/browser/` for pointer and keyboard entry, independent strengths, tracking changes, reload, guest handoff and retries. Run the relevant phone, print, tracking, drafts and save cases against the disposable app once group 2 is available.

## 5. Private and public results

Group 5 waits for group 1 and can use independent fixtures while groups 2–4 proceed. It owns `Result.tsx`, `models/review.ts`, review stories, review tests and the review and share browser journeys. Keep shared live fixtures unchanged.

- [x] 5.1 Preserve intensity by group and ID through `projectReview`. Test repeated IDs, unnumbered groups, old responses, pinned labels, language reordering and unchanged `selectReview` behavior in `review-model.test.ts`.
- [x] 5.2 Render read-only markers using the existing review rows on both routes. Verify [saved review behavior](specs/tasting-wheel/spec.md), one accessible target per selectable row, no editor, owner-only actions and unchanged history cards in review and route tests.
- [x] 5.3 Add typed permanent `Review` stories for private, public, untracked, unrated and mixed results. Inspect both locales on phone and desktop and test row filtering, All infusions and phone panel switching without losing values.
- [x] 5.4 Extend review and share journeys for two strengths on the same ID. Run them with the group 2 API and verify anonymous access, no draft or private data reads, unavailability on trash and recovery on restore.

## 6. Integrated verification and prototype retirement

The integration owner waits for groups 1–5 and owns combined checks, reviewed board references and final cleanup. Keep the approved prototype available until all comparisons and checks succeed.

- [x] 6.1 Use the disposable Compose setup from the repository README. Run Django tests and the relevant browser journeys with mock OAuth, the actual gateway port and disposable publication credentials. Verify add in one tap, hold to rate, caption changes, reset to 0, offline resume, save, replay, later catalog publication, owner review and public review end to end. Record commands, outcomes and skips.
- [x] 6.2 From `frontend/` run `npm run storybook` and compare permanent stories with [S2 revision 6](design.md#approved-storybook-reference) live in English and Ukrainian on desktop and phone. Check the number on the thumb, all five tasting phrases, unset state, size, soft fill, contrast, focus, announcement, touch retargeting and all key interactions. Record the checkout, permanent story IDs and comparison results here. Recover a missing winner from its source checkout or return to Design if unrecoverable.
- [x] 6.3 Run `npm run verify:design` and `npm run build` with Node 24. Follow `frontend/verification/README.md` to preserve and inspect diffs, review any intentional board updates individually and rerun verification. Never replace references solely to pass. Leave cleanup pending for any gap.
- [x] 6.4 After successful verification, check references, ownership, local edits and the approved blob. Remove only `frontend/stories/AromaIntensityPrototype.stories.tsx`, preserving shared fixtures, permanent stories and screenshots. Record the removed path and comparison here before rechecking. Confirm `pages-prototypes-aroma-intensity--compact` is absent from the refreshed Storybook index, reopen the permanent stories and rerun `npm run verify:design`. Record checkout, IDs, checks and outcomes here before marking complete.

## Verification record

### S2 comparison

Verified in `/Users/Andrii/Code/Pet/tea-taster` on `main` at `acc7a8739599af1f1b466329276e1d86b295d82f` plus the working changes. Ran `npm run storybook` from `frontend/` on 6024. Compared `pages-prototypes-aroma-intensity--compact` (S2 revision 6) with `pages-live-tasting--aroma-intensity` in English and Ukrainian at 1440 × 900, 390 × 844 and 320 × 568. The application opens the control only on hold. The reference starts with Lemon open at 2. An unset aroma previews 4 on hold as clarified during Apply. Ordinary picks and dismissed holds create no rating.

- The 286 px panel remained stable across all six positions. All five tasting phrases, reset text, accessible values and thumb digits matched in both languages. The active area measured 264 × 44 px. The panel was within 1 px of the reference position.
- `molecules--intensity-slider` and `molecules--aroma-strengths` matched the 24 px numbered thumb and 18 px upper-right marker. The marker uses dark green on light green at 7.18:1 contrast. The thumb has white text at 8.55:1. Verified mixed and plain chips, wrapping, removal, keyboard focus, touch targets and inert marker taps.
- `pages-selections--mixed-strengths`, `pages-selections--session-strength`, `pages-selections--empty`, `pages-selections--crowded` and `pages-live-tasting--pending` covered expansion, independent groups, unset picks, scrolling and lockout. Verified long press, sliding across sectors, release in place, tap, drag, keyboard entry, focus return, live announcements, Escape, resize, cancellation and reset. Fixed a touch-generated mouse press that moved focus away from the open slider. Repeated the six live viewport and language combinations.
- `pages-review--aroma-intensity`, `pages-review--shared-intensity`, `pages-review--session-intensity` and `pages-review--saved-workspace` showed the same markers or plain chips in the existing result rows without an editor. Filtered by infusion, returned to All, switched panels and checked both locales on desktop and phone. Verified accessibility attributes and live-region content in Chromium. Touch was simulated. Physical devices and screen-reader audio were outside these checks.

### Integrated save and review

Used `PORT=8321 docker compose --env-file /dev/null -p tea-intensity-test -f compose.yaml -f compose.test.yaml` for the disposable stack. The PostgreSQL migration from 0007 preserved a previously stored pick with a null strength. `python manage.py makemigrations --check --dry-run` found no drift. Inspected `/api/v1/schema/?format=json` for optional integer values from 1 to 5 on save and detail, with no change to the correction contract. Applied the same additive 0008 migration on the running local development stack without backfilling existing picks.

- `python manage.py test` in the disposable API container passed all 31 tests.
- From `frontend/`, `MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8321 npm run browser` with an ephemeral `TEST_ADMIN_PASSWORD` passed all 74 journeys with no skips. The first run exposed a race in the publication test. Waited for the checked tracking control and the current infusion heading before rating. Reran publication alone and the full suite.
- Checked tap, hold, all captions, explicit confirmation, zero reset, offline reload, guest transfer, exact retry, catalog publication, private and public review, anonymous request and storage isolation, trash, restore and purge. The historical wheel retained Lemon at 4 and 2 in different infusions after the live catalog changed.

### Design checks before cleanup

Ran Node 24.17.0, `npm run build-storybook` and `TEA_CANDIDATES=1 npm run test:boards`. Preserved actual, expected and diff images in the local test results. Inspected hint placement below the selections on boards 1 and 18, the empty instructions on 10 and the English and Ukrainian phone trays on 12 and 13. Only those five hint additions justified reference updates for this change. A seven-pixel antialiasing difference on 16 also occurred on the unchanged checkout. Kept its reference and comparator intact for intensity.

The shared checkout was also changing the wheel paper. Its first lint pass reported a mask color in that separate work. Used an isolated copy of the same HEAD with the intensity changes only, the approved prototype and `npm ci`. Both `npm run verify:design` (76 unit tests, 171 catalog checks and 19 board comparisons) and `npm run build` passed. The shared checkout then passed lint, production build and all 19 comparisons with the concurrent texture changes. Compared the five updated boards against the isolated versions to confirm that the hint areas remained identical.

### Prototype retirement

The S2 comparison above passed before cleanup at the recorded checkout. Verified ownership, references and the unchanged local blob `fe335ab7c79b4b34ea4f5c2ae273b90f35bb974a`. Removed only `frontend/stories/AromaIntensityPrototype.stories.tsx` including its inline helpers. Kept the shared `LiveFixture.tsx` and `springMist.ts`, the eight permanent examples, all 12 approved screenshots and unrelated work.

Rechecked the same checkout on `main` at `acc7a8739599af1f1b466329276e1d86b295d82f` with the shared working changes. Both the refreshed live Storybook index and rebuilt static index omitted `pages-prototypes-aroma-intensity--compact`. Reopened all eight permanent story IDs recorded under the S2 comparison, covering both languages, mobile and desktop. Confirmed that clearing Lemon leaves Jasmine at 5 and that dismissing the next preview leaves Lemon unrated. Verified the live and shared manager links. The final `npm run verify:design` passed lint, type checking, token checks, all 76 unit tests, 173 Storybook checks and 19 visual boards. The final `npm run build` succeeded. The disposable test project and its volume were removed.
