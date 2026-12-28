# Versioned wheel verification

## Ownership and isolation

Only `select-versioned-tasting-wheels` belongs to this batch. The source checkout was `/Users/Andrii/Code/Pet/tea-taster` on `main` at `a02b5ed11b4e9d00608e0d1736f698dfdd6da841`. Its unrelated deployment work and independent prototypes stayed there. Initial OpenSpec validation passed 36 entries. The approved picker moved into the isolated checkout. The coordinator committed revision 4 at `b9c70da` and the shared interface at `6907c555301815431e6552517be9f82c4fa60202`.

All paths below start at `/Users/Andrii/Code/Pet/tea-wheel-d28/`. The three workers started from that shared interface. The coordinator reviewed their changes and merged them one at a time into `integration` on `codex/parallel-integration-wheel-d28`. No merge required conflict resolution.

| Owner and directory | Branch | Work and review | Result → integration |
| --- | --- | --- | --- |
| gallery | codex/wheel-d28/gallery | Design system, gallery, artwork and private result. The component suite passed 66 checks. | `8f9dbf5` → `51b30ac` |
| catalog | codex/wheel-d28/catalog | Django publication, administration, v2 representations and save validation. Review corrections followed the first merge. | `eceb46f` → `31f0452`, `1011085` → `8eb6152` |
| draft | codex/wheel-d28/draft | Draft storage, switching, notice and recovery. The focused run passed 100 tests. | `056786c` → `5c435ae` |
| coordinator, integration | codex/parallel-integration-wheel-d28 | Generated contract, real requests, gateway fixtures, comparisons, operator guidance and final verification | `681937b`, `e703620`, `1ec548b`, `7f26ff2`, `bc90de7`, `2736922`, `8377736`, `1924e7e` |

## Data and access review

The catalog owner reviewed `backend/tea/features/` at `eceb46f` and corrected publication at `1011085`. The coordinator checked the combined behavior through `1924e7e`. Test names below refer to `wheels/tests/test_catalog.py` and `tastings/tests/test_wheel_editions.py`.

| Principle | Caller, boundary and decision | Evidence |
| --- | --- | --- |
| Single responsibility | The reference editor calls `wheels/services.py` to publish reference snapshots. The authorized `WheelAdmin` action calls `publish_wheel` to freeze one edited composition. Each transaction locks Head before publication. | Invalid compositions roll back. Earlier publications retain their own membership and labels. |
| Open/closed | `wheels/snapshots.py` builds the tree from ordered WheelFamily and FamilyAroma links. Staff can reuse existing nodes without changing submission parsing. Artwork still needs a supported renderer. | `test_add_and_reuse_family_without_changing_original_publications` |
| Substitution | `wheels/queries.py` exposes free editions with the same version and stable node identity contract. `tastings/validators.py` validates picks against the pinned tree. | `test_free_choices_pinned_ids_and_complete_compositions` and the switched Lotus gateway save |
| Interface segregation | `wheels/views.py` attaches alternatives only on current reads. Private owner details retain edition metadata. The public allowlist stays limited to historical tree and revision for the wheel. | `test_historical_premium_detail_exact_replay_and_public_boundary` plus strict public reads |
| Dependency inversion | `WheelAdmin.set_default` delegates to `choose_default`. New submission admission uses `WheelVersion.selectable`, independent of browser flags and manual grants. | Admin permissions, unpublished defaults and forged premium submissions were exercised. |
| DRY | `wheels/types.py` supplies edition metadata and `wheels/validators.py` centralizes artwork compatibility. Keep validation shared by publication and selection. | Unknown artwork cannot replace the default. Historical private reads and exact retries still succeed. |
| Simplicity | `choose_default` locks the singleton Head in its transaction and writes one pointer. Preserve the existing owner lock, fingerprint and replay order in the tasting save transaction. | `test_competing_free_choices_replace_one_pointer`, saved review after republication, same-request replay and conflict |

Review findings and retests

- W1. Reassigning a family link could retain an old aroma alias. `wheels/models.py` clears the aliases on identity change. The reassignment regression test passed.
- W2. An empty reference branch could invalidate publication. `wheels/snapshots.py` prunes empty branches while retaining the editor data and rejects a wholly empty tree. The reference pruning and invalid publication tests passed.
- W3. Unsupported artwork could be chosen for a new publication. Version validation now guards publication and default selection. The unsupported version and private history tests passed.
- W4. Reversing `backend/tea/migrations/0018_wheel_catalog.py` could destroy associations. The migration is forward only. The custom legacy tree and rollback test and isolated upgrade run passed. During application rollback, keep the upgraded database intact and earlier code read-only. Restoring an earlier schema requires a pre-upgrade backup.

The catalog checks included `python3 testing/backend/verify.py`, its `--strict` mode and `python3 testing/backend/upgrade.py`. The integrated verifier passed 348 tests, 33 without historical adapters, 112 harness tests, 181 historical HTTP requests, 26 schema operations, 19 application migrations and two seeds with 281 stable identities. No test skips or design exceptions. The scenario inventory checks preservation separately from behavior.

## Frontend review

- Readability. `models/wheels/switchWheel.ts` expresses identity matching. `hooks/wheels/useWheelSwitch.ts` coordinates requests and `WheelSwitchNotice` owns the passive summary.
- Predictability. Check ownership, draft revision, pending submission, request order and flag generation before replacement. An edit expires undo. Tests covered delayed and failed requests, stale handlers, lock contention, partial overlap and no overlap.
- Cohesion. The design system owns the header portal, `StyleGallery`, artwork, profile and saved result. Tasting owns draft and storage changes. No token change was required.
- Coupling. Typed edition and picker props keep rendering independent of request and storage code. The optional fields permit historical inputs. TypeScript review covered narrowing of switch results, readonly options, generated contracts and effect cleanup. Legacy artwork uses T room when no recorded renderer exists.
- Accessibility. Card names include their visible labels. Keyboard access, dismissal, reduced motion, phone rows and all six hover paths were exercised. The English desktop and phone picker checks produced no axe violations. Storybook covers Ukrainian and Czech as well.

## API evidence

The coordinator regenerated the pair with `npm run api:generate` on the isolated development API. `npm run api:check` passed against the isolated services. `npm run api:test` passed 146 responses including 143 JSON validators and 22 strict transport tests. The generated pair fingerprint was `bb1ff66cde3e0ce7716af9daa6fcca72e7d18d102794db2e1ba5b31de0e00a57`.

Each `NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify` run used a fresh gateway and database. Each passed 266 checks and 210 retired route denials, including the session probe. Local reports are under `frontend/test-results/`.

| Phase | Revision | Working source | Report |
| --- | --- | --- | --- |
| Integration, flag on | `51b30acb5f330acfb38bb0963ee13c59a7840828` with the catalog merge in progress | `1c9bb1634bbf48dbd6669f7d327afb9d2bd694a0ccd0573440ea159ad75e83c9` | `strict-implementation.json` |
| Final code, flag off and on | `1924e7e8a6ab2efa94e1fbb87c5fbc88c09bd13a` | `32b406b54802352613cc258b056d88ae9f6ea98638c04b52402c0b73f0b6600b` | `strict-final.json`, `strict-final-on.json` |

| Operation | Verified results |
| --- | --- |
| GET `/api/v2/wheels/current/`, `/api/v2/wheels/{id}/` | 200 current choices and pinned Minimalist, T room, Lotus and historical versions. 404 missing, 406 format. HEAD, OPTIONS and method rejection checked where applicable. |
| POST `/api/v2/tastings/` | 201 create, 200 replay, 409 conflict, 400 invalid, 403 guest, 406 format, 415 unsupported media |
| GET `/api/v2/tastings/{id}/` | 200 private detail, 403 guest, 404 missing, 406 format, HEAD and OPTIONS 200, PUT 405 |
| GET `/api/v2/public/tastings/{token}/`, PATCH `/api/v2/tastings/{id}/sharing/` | 200 visitor, signed-in, consent and allowed notes, 404 missing or revoked, 406 format, HEAD and OPTIONS 200, PUT 405. No private edition disclosure. |

The vendor media type passed for current, pinned, create, replay, detail, public and consent requests. No subscription service was added. A deliberately constructed historical premium record covered backend access after entitlement loss. The browser exercised that case with a controlled detail response.

## Integration and visual checks

The flag-off run of `npm run verify:journeys` passed 139 of 139 through the isolated gateway. The flag-on run of `browser/profile/style-release.spec.js` and `browser/profile/styles.spec.js` passed ten of ten. Both used disposable accounts. The checks included the staff action, change of default, phone gestures, guest selection, stale flag behavior, immediate undo and a real private save and reload of Lotus folio. Earlier fixture failures were resolved by explicitly selecting T room for legacy ring and historical label assertions and testing the 144 Minimalist selections separately.

The comparison links and story IDs are in [task 5.4](tasks.md#verification-notes-for-54). The temporary study and its private fixtures were removed in `8377736`. Inspection of both original and integration source directories found no remaining picker study. Live Storybook on port 6048 and the rebuilt static index each had 357 entries, including 11 permanent tasting wheel stories, the three saved review cases and the guest start. No temporary picker ID remained.

Only the action in the header changed on reference boards 1, 4, 8, 10, 12, 13, 16 and 18. The two private review boards lost the picker. The live ones now say Wheel. The reviewed pixel differences were confined to rows 15–32. Both sets of 19 references passed before removal, including the Linux x64 browser. Verification retained the original comparison rules and tolerances.

After removal, `npm run verify:design` and `npm run verify:frontend` each passed their code, 439 unit and 416 Storybook checks. The combined commands stopped on intermittent macOS board differences on board 1 or 18. The preserved frames differed by at most one channel level at x 25–30 and y 255–461 beside the form. Both expected images still match the original checkout throughout that region. The same test suite passed all 19 comparisons in each checkout with `npm run test:boards -- --fully-parallel --workers=2`. A separate default run also passed 19 in integration. The production build and `node verification/architecture/continuity/check.mjs` passed. The board fluctuation can recur on macOS. No baseline or threshold was adjusted to accommodate it.

The isolated design checkout used `8377736`, before a test-only adjustment to a historical English assertion. Application code and stories matched integration. After verification the temporary worker checkouts and disposable database stacks were retired. OpenSpec strict validation passed all 37 entries before archiving. No production service or real subscription was exercised.
