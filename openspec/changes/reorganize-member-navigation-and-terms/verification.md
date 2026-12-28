# Open spread verification

## Integration boundary

The local integration checkout is `/Users/Andrii/Code/Pet/tea-nav-d28/integration` on `codex/parallel-integration-nav-d28`. It starts at main `41ff99f` with the reviewed plan added in `e22eeb8`. The original index and working tree stay with their owners. No production service or data is involved.

The original checkout passed all 38 OpenSpec validations. The isolated base passed 37. The additional untracked proposal for informational notices and its API work are outside this batch. Reconcile its gate, translations and shared legal reader when combining that work. Preserve its non-blocking informational path. The earlier account-management delta must precede this drawer delta at spec sync.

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

All drawer differences stayed within x 0–299. All Profile differences stayed within x 1158–1439 and y 135–274, including the shadow. Both reviewed boards passed normal comparisons on both hosts. Linux used the pinned Chromium shell and verified all Linux checksums. A separate Mac run reported 914 pixels on the narrow scroll indicator of board 1 at x 25–30. Kept its diagnostics and did not update that reference.
