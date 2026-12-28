# Open spread verification

## Integration boundary

Parallel implementation used `/Users/Andrii/Code/Pet/tea-nav-d28/integration` on `codex/parallel-integration-nav-d28`. It started at main `41ff99f` with the reviewed plan added in `e22eeb8`. The parallel runs left the original checkout untouched. No production service or data was involved.

At discovery the original checkout passed 38 OpenSpec validations and the isolated base passed 37. The informational notification work was still uncommitted. When main reached `52f65b0`, integration merged that revision as the second parent of `89c6bde`. The seven conflicts were in LegalLinks, Registration and its stories, RegistrationGate and its tests, the registration journey and the verification guide. The merge retains the versioned reader, non-blocking notice and account-specific dismissal. Reading a document and leaving the full review both leave dismissal unchanged. An informational or dismissed decision permits saving. The full Close-only panel remains covered in Storybook. Backend, wire contracts, generated types, validators and existing wheel references match `52f65b0`. The earlier account-management delta supplied the three-destination drawer that this change supersedes.

### Parallel work

The integration owner serialized the shared exports, route wiring, translations, test inventory and merges. Each row used `/Users/Andrii/Code/Pet/tea-nav-d28/<worker>` on `codex/nav-d28/<worker>`. All eight implementation tips are ancestors of integration. Their clean worktrees were removed after review.

| Worker | Base | Merged tip | Responsibility |
| --- | --- | --- | --- |
| spread | `e22eeb8` | `abf8775` | Shared panel layout and landscape |
| legal | `e22eeb8` | `e1c8d2c` | Legal links, reader and attribution |
| drafts | `57819e3` | `24058ea` | Sharing controls and owner-safe removal |
| renewal | `57819e3` | `7dd9aa5` | Account discovery across routes |
| menu | `57819e3` | `45944d9` | Drawer and profile menu |
| review | `89aa125` | `4ee5a0d` | Registration and renewal panel |
| guard | `89aa125` | `b8c9c79` | Duplicate submission and stale recovery review |
| save | `d71a8f9` | `013503a` | Save and Retry preflight |

## Shared presentation

Node 24, the local Storybook catalog and Chromium were used. The shared spread and artwork in `abf8775` passed 25 focused tests and 15 responsive accessibility checks. The legal variants in `e1c8d2c` passed 18 responsive accessibility checks and 24 keyboard reader interactions. In the combined catalog, `templates-spread--introduction`, `templates-legal--panel`, `templates-legal--drawer` and `templates-legal--attribution` fit at 1440 × 900, 390 × 844 and 320 × 568 in English, Ukrainian and Czech. Keyboard dismissal restored link focus. The current destination in `organisms-overlays--current-destination` received arrow focus, retained 44 px targets and returned focus on Escape at a 720 × 450 CSS viewport with scale factor 2.

The shared stage passed `npm run verify:code` and 44 shell and system tests. The six account Save decisions passed unit checks and `npm run verify:architecture` passed with advisory warnings. The pre-integration local gateway checks passed for offline guest controls, stale registration, renewal and informational reading.

## Review decisions

| Area | Decision |
| --- | --- |
| Readability | Use named review states and a single decision for Save and Retry. |
| Predictability | Each destructive or contractual action requires an explicit user event. A successful agreement cannot replay a write. |
| Cohesion | The design system owns the spread, image, legal layouts and menu states. Account owns decisions, sharing owns reusable controls and tasting owns draft storage. |
| Coupling | The shell and page entries compose public feature exports. The tasting workspace receives a callback and has no account dependency. |
| TypeScript | Keep narrow state unions, explicit callback outcomes and source-scoped effects. Use the existing negotiated response types without extending the API. |

## Integrated controls and screens

The sharing extraction in `24058ea` and the account read in `7dd9aa5` preceded the screen changes. The shell binds direct Settings to the owner and revision. It uses the same controls on a saved result. A failed initial read retries reading. A later write failure still retries the pending write. Disconnecting before the first Settings visit on Home and in a tasting worked in Chromium. A member can return offline to the edited tasting. Clearing the last draft in a disconnected tasting leaves the empty state visible until Home can load. This avoids a failed route transition.

The Profile and drawer changes in `45944d9` and Registration in `4ee5a0d` were integrated before the submission guard in `013503a`. The additional review fix in `b8c9c79` reproduced and fixed duplicate submissions across navigation and reusing a rejected release after a failed 409 refresh. The account suite passed 61 checks. The localized Profile → Account selector worked through the local gateway in English, Ukrainian and Czech. The deployment script passed `node --check`. No deployment ran.

All 93 affected browser journeys passed on the first integrated candidate with mock OAuth. This includes mandatory review from Account and from a validated Save, separate submission after agreement, preserving an exact pending retry, authorizing no write on an invalid form, two-tab deletion and sign-out, and returning to the same infusion, tea, aroma and notes. The original guest controls and saved-result preference checks now wait for the asynchronous storage outcome. The drawer journey identifies the selected aroma independently of its intensity control.

## Visual review

Compared revision 1 with 45 live captures from `npm run storybook` on port 6170. The comparison covered `pages-history--profile`, `pages-history--drawer`, `pages-settings--member`, `account-registration--renewal` and `account-registration--notice` at 1440 × 900, 390 × 844 and 320 × 568 in en, ua and cs. Panel and landscape sizes matched. The standalone review stories omit the 48 px shell header. The original live study lost its informational translation during concurrent work, so the real localized description wraps onto an extra line on some phones. The six saved agreement and Close references matched to within four channel levels below the header. The menu backgrounds use the permanent history fixture. The drawer keeps the keyboard focus ring and the profile shows Pat's fixture identity.

All 45 checks fit the viewport width. The brand link now also has a 44 px target. Twelve repeat checks at 720 × 450 CSS pixels and scale factor 2 verified focus, visibility of the last action and minimum target height. Short-screen checks covered 320 × 180, the 36 px safe area, scroll restoration, Escape and backdrop touch. Also exercised `pages-member-drawer`, `pages-privacy`, `pages-account--review-terms`, `pages-live-tasting--deferred-terms`, `pages-live-tasting--waiting-for-review` and `pages-settings--cleared-offline`. Registration had 23 focused clean axe scans and the five scoped menu and drawer scans were clean.

### Reference decisions

Reviewed `TEA_CANDIDATES=1 npm run test:boards` against the previous images and Open spread. The new drawer retains Tasting history and My teas, removes two previous entries and moves documents into a two-column footer. The new popover adds two destinations above Sign out. New files retain all three historical drawer and profile images and their hashes. The route register adds Settings, the component register adds Spread and the catalog register adds 33 named stories with their test identities.

| Host | Board 3 changed pixels | Board 7 changed pixels |
| --- | --- | --- |
| macOS arm64 | 5,285 | 32,165 |
| Linux x64 under emulation | 4,675 | 32,185 |

All drawer differences stayed within x 0–299. All Profile differences stayed within x 1158–1439 and y 135–274, including the shadow. Both reviewed boards passed normal comparisons on both hosts. Linux used the pinned Chromium shell and verified all Linux checksums. A repeat resolved a three-pixel difference on the profile name. The only new images are `3-library-drawer.png` and `7-account-menu.png` for each host. The Linux checksum register and frontend continuity checks retain the old images. Tokens and pixel tolerances are unchanged.

Some Mac runs reported 914 or 917 changed pixels on the inner paper edge on boards 1 and 18. Decoding the images confirmed a maximum of one channel level within x 25–30, y 255–461. Kept the diagnostics and the original references. All 19 passed on a normal repeat.

## Combined verification

At `frontend/src/features/shell/components/Layout.tsx` near line 55, keyboard navigation previously left focus on the closed profile trigger. In `c54ed44` the shell focuses the new Account or Settings heading on a destination change. The level-one headings accept programmatic focus without joining the Tab order. The three browser journeys with added focus assertions passed for guest, member and offline entry. Rechecked both routes at 1440, 390 and 320 px in all three languages through the gateway. Escape still restores the original trigger. The three updated story surfaces were `templates-spread--introduction`, `pages-account--member` and `pages-settings--member`.

The architecture check examined 743 sources and reported 156 advisories. Reviewed the length of AccountPanel, RegistrationGate and LiveWorkspace. These boundaries keep account rights in the one-page panel, decisions in account and submission inside tasting. Layout handles route transitions and offline entry together. The eighth subdirectory under `src/pages` gives Settings an independent route. The seven-file limit passed. No policy exceptions were added.

### Test runs

From `frontend/` on Node 24, used `VITEST_MAX_WORKERS=4` and `TEA_PARALLEL_CATALOG=1` for the two suites in separate clean checkouts of `c54ed44`. The integration owner ran the browser checks against disposable Compose project `teanavd28` with mock OAuth on port 58431.

| Command | Result |
| --- | --- |
| `npm run verify:design` | Lint, TypeScript, 521 tests, Storybook build, 488 catalog checks and 19 Mac boards passed. |
| `npm run verify:frontend` | Architecture, formatting, code, the render suite, the Next production build and continuity passed. The inventory includes 15 routes, 429 stories and 22 retained image digests. |
| `npm run browser -- browser/account browser/history/share.spec.js browser/tasting/save.spec.js browser/visual/responsive.spec.js browser/visual/phone.spec.js` | All 93 selected journeys passed. The wider browser inventory contains 152 cases. Only the affected set ran. |
| `node --check testing/deployment/free-journey.cjs` from the repository root | Syntax passed. Only the localized navigation step ran locally. No live OAuth or production deployment ran. |

Earlier runs included a Czech provider tooltip contrast failure and timeouts in the premium result and invalid phone measurement tests. The tooltip and phone case each passed three focused repeats. All three passed in the full reruns without changing assertions, timeouts or the image comparator. The Vite configuration and Next static optimization warnings remain. No required case was skipped.

Strict validation of this change and all 37 OpenSpec validations passed. At the parallel handoff 20 of 21 tasks were complete. Task 6.4 required access to the owning checkout.

### Service evidence

On the disposable development gateway, ran `npm run api:check`, `npm run api:generate`, compared both generated files with Git and repeated `npm run api:check`. The pair stayed byte-identical. `npx vitest run src/features/history src/shared/http --environment jsdom --maxWorkers=2` passed 91 tests. `npm run api:test` and strict `npm run api:verify` passed after regeneration and again after the focus correction. The latter used a fresh database and covered 152 response cases, 148 JSON validators, 22 transport tests, 284 live results and 210 retired route denials. Save and exact replay used `POST /api/v2/tastings/` with 201 then 200. Terms discovery and acceptance used `GET` and `POST /api/v2/account/terms/` with 200. Explicit notice dismissal and its repeat returned 204 from `POST /api/v2/account/terms/dismissals/`.

| Implementation evidence | Value |
| --- | --- |
| Revision | `c54ed44b8fdf33d3444b4fb2e03df8a0ad9b56dd` |
| Working source | `a1f770e633356f45b494090a2fdd0e0351a3e8305a0e669ebe5c9c321469c394` |
| Contract input | `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9` |

`python3 testing/backend/verify.py` passed on the reconciled server tree at `89c6bde` with 112 harness tests, 369 application tests, 33 additional tests with historical adapters disabled and 21 application migrations. No failures or skips were reported. The 722 inventoried scenarios describe coverage and require separate evidence of behavior.

The backend diff from `52f65b0` is empty. Account still owns terms policy and tasting owns its locked save and receipt. The page adapts only the preflight callback. Current and informational paths use the same validated request, failure handling and retry semantics. The pure decision can run without HTTP, receives only review state and is shared by Save and Retry. It adds no read, endpoint, cross-feature database access or server exception. Existing owner checks, lock boundaries and transactions stay in place.

## Merge and prototype cleanup

The owning checkout was `/Users/Andrii/Code/Pet/tea-taster`. Main merged `5a4cff6` into `52f65b0` as `d3e4618`. All 20 untracked proposal files matched `e22eeb8`. The seven overlapping files were ProfileMenu, navigation styles, the three locales, the account browser tests and the Member Drawer stories. The merged menu keeps the administrator shortcut first and preserves its restricted role, target, accessible name, focus and refresh tests. The only change from the integration tip was the restored translated accessible-name assertion. No API, generated pair or backend change was needed.

Before removal, the live approved study and permanent renewal page had identical panel and artwork dimensions in English at 1440 × 900, Ukrainian at 390 × 844 and Czech at 320 × 568. The earlier comparison covered all nine locale and viewport pairs. Only the six untracked files below referenced this study or its helpers. The integration owner checked their contents and removed them from `frontend/stories/` during Apply.

- `MenuAndTermsPrototype.stories.tsx`
- `MenuAndTermsPrototype/Navigation.tsx`
- `MenuAndTermsPrototype/Pages.tsx`
- `MenuAndTermsPrototype/Study.tsx`
- `MenuAndTermsPrototype/model.ts`
- `MenuAndTermsPrototype/study.module.css`

The live Storybook index on port 6024 went from 442 to 441 entries. The only removed ID was `pages-prototypes-menu-and-terms--a`. The rebuilt local index matched all 441 remaining IDs. It includes the 429 committed entries plus 12 local Glazed Cup, Ink Wheel and Ripple Pools examples. Both indexes retained the permanent examples. The shared tasting and review fixtures and all 14 approved images matched the reviewed files.

Reopened `pages-history--profile`, `pages-history--drawer`, `pages-settings--member`, `pages-account--review-terms`, `pages-live-tasting--deferred-terms`, `account-registration--renewal`, `account-registration--notice` and `pages-member-drawer--administrator`. All 24 checks across the three viewport and language pairs passed.

### Checks after removal

The owning checkout passed `npm run verify:design` with 521 unit tests, 500 Storybook checks and all 19 visual boards. The 93 affected browser journeys listed above also passed after removal using the clean merge commit and a fresh mock OAuth gateway. The development schema check, 152 response cases and 22 strict transport tests passed. Strict `npm run api:verify` validated 284 live results and 210 retired route denials at `d3e4618`. The source fingerprint was `d9ebc91496201666831e2b31262e04cdbf249ea74b5913ece80078b982582c0f` and the contract input was unchanged.

The 390 px hover test at `.storybook/profile/profile-controls.spec.mjs:118` timed out once in the separate clean checkout. It passed three focused repeats and the owning checkout's full design run. No baseline, timeout or comparison changed. A subsequent unit run exposed a race in the test at `RegistrationGate.test.tsx:372`. The waiting label can appear before the first terms request starts. Commit `edb0636` waits for both initial reads before simulating focus and checks that the refresh issued both replacement reads. All 19 gate tests passed. Only test code changed after browser verification.

At `edb0636`, `npm run verify:frontend` passed the source checks, all 521 unit tests, the Storybook build and all 488 committed catalog checks, including the hover case. It stopped at board 1 with the same 914-pixel rounding difference described above. All three diagnostic PNGs matched the prior occurrence byte for byte. Resuming at that stage with unchanged checks passed all 19 boards, the production build and the complete continuity inventory.

```sh
TEA_CANDIDATES=0 npm run test:boards && npm run build && node verification/architecture/continuity/check.mjs
```

All required stages passed. No thresholds, baselines, permissions, server contracts or release settings changed during cleanup.

### Archive

OpenSpec reported 21 of 21 tasks complete on 2026-12-28. The frontend specification now uses the two-row member drawer in place of the earlier account-management layout, updates Profile and adds browser Settings. The terms specification adds full review and deferred mandatory return. All five requirements matched the approved deltas. Both purpose sections, all unrelated requirements and the separate informational notice behavior were preserved.
