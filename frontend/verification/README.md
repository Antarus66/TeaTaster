# Checking the Tea Taster design

Use Node 24, the committed lockfile and Playwright's own Chromium. From frontend run

```sh
npm ci
npx playwright install chromium
npm run verify:design
npm run build
```

The design command checks source boundaries, types, unit fixtures and generated
tokens. It builds the static [catalog](../stories/README.md), checks public
component and overlay exports, runs interaction and axe checks with network
access blocked, then compares the [19 board fixtures](boards.mjs). Run
`npm run test:storybook` or `npm run test:boards` separately after building
Storybook to diagnose a specific failure.

## Reviewing the visuals

The original references were reviewed against *Tea Taster · Tasting workspace and
history (1).html*. They capture production components with deterministic local
data. They measure regressions against the implementation. They are not raw
screenshots extracted from the supplied file. Revision 2 of simplify-review-and-navigation updates the shared icons, fixed wheel, history and tea lists, drawer and compact review rows. No download is needed at runtime.

| Boards | What to check |
| --- | --- |
| 1, 10, 16, 18 | Compact details with tracking above the inline measurements on the left, Selections on the right, validation in both locales, empty state and six crowded groups. Empty Save remains disabled. |
| 2, 3, 7, 14, 17 | History with funnel and bin, two-link drawer with Local drafts, undimmed profile, compact history, Black and Lemon recovery. |
| 4, 8 | Spring Mist, second infusion versus all, no selection totals, measurements only under the first row. Owner controls depend on access. |
| 5, 6 | Guest Lemon hint and inline tea correction with archive controls. Board 6 uses the same raised circular bin as history. |
| 9 | Token specimens and live examples on a 1440 × 3200 page, including the archive restore icon between Edit and Archive. |
| 11, 15 | Inline staged editor and phone sheet. Access to Clear all is retained. |
| 12, 13 | English and Ukrainian 390 × 844 tasting with a 358 px interactive wheel and 44 px actions. Numbered shortcuts remain available without a manual assignment action. |
| 19 | A single read-only chip per choice alongside the review projection. Lemon occurs twice in the three detail groups. |

The paper background is shared across all routes. Boards 4 and 8 use the saved tasting scrolls with the Privacy action and centered infusion rows. Board 9 includes the spaced rating and board 19 orders the review choices by translated label.

Boards 1, 4, 8, 10, 12, 13, 16 and 18 include the three tasting views with
Full wheel selected. Check the baseline under the tabs and the borderless header. At 1440 × 900 the tabs fit within the 48 px header.
At 390 × 844 they occupy the next row and the wheel retains its 358 px
diameter. The guest home preview on board 5 has no tasting tabs.

Use the [six Spring Mist stories](../stories/README.md#tasting-profiles) for
the plan and tower. Check infusion 1 on the wheel, manual selection of 3, then All, both languages, label toggles,
keyboard rotation, zoom and a mid-transition reversal. Use Profile Strengths
to compare explicit 4 with unset. The catalog tests check the fitted wheel,
touch gestures, narrow screens and the fallback if the canvas is unavailable.

The wordmark uses local Shippori Mincho 700 in the header and drawer, 500 elsewhere, and
headings use Lora 500. Board 5 wraps the English headline and board 9 shows
the shared heading specimens. Check the rendered fonts before reviewing layout.

All wheel labels use local Source Sans 3. Uppercase families and subgroups keep
their distinct sizes at weight 400. Choices use weights 450,
525 and 700 without a glyph outline. Check both languages. Compare the
lettering with the approved wheel sample and check the affected rings at
normal, hover and selected weights. The Foundations overview includes the wheel font.

The full wheel uses production SVG geometry and version-specific colors.
The comparison and filter examples isolate the relevant controls. Fixtures
use invented account data. Clock, time zone, languages, dimensions and scale
are fixed by the Playwright configuration and board suite. Font rendering
depends on the OS. Use macOS 27.2.1 arm64 with the system fonts and bundled
Chromium revision 1260 for these captures. Other hosts may rasterize differently.

Compare decoded pixels exactly except for observed desktop rounding in the
infusion number control (up to 40 edge pixels differing by one channel level)
and a single edge pixel near the validation message (up to seven levels).
See pixels.mjs for the bounds. A mismatch keeps expected, actual and diff
images in test-results/boards. Preserve those files before rerunning.

For a proposed visual change, rebuild Storybook and run
`TEA_CANDIDATES=1 npm run test:boards`. This writes candidates only under
test-results/boards. Check the affected images against the design, inspect
dimensions, translation, contrast, keyboard behavior and stored choice IDs,
then copy only reviewed images into references and rerun verification.
Never treat candidate generation as a successful comparison.

## Integration checks

Follow the [disposable Compose setup](../../README.md) with mock OAuth.
Supply TEST_ADMIN_PASSWORD for the local browser-admin fixture before running
`MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8321 npm run browser` with the actual
gateway port. The publication test changes the disposable catalog. Record
skips separately. Touch and reduced viewport checks simulate input conditions.
Physical device keyboard behavior still requires a device.

For focused profile checks on the same stack, run
`npm run browser -- browser/profile/profile-live.spec.js browser/profile/profile-review.spec.js browser/profile/profile-parity.spec.js`
with the same environment. These journeys cover interrupted edits and saves,
owner filters, anonymous and signed-in revocation, and identical canvas output
before saving, on first review, after reload and on a shared link. Check both
tracked and untracked payloads for accidental defaults.

## Architecture and preservation

Use Node 24 and run `npm ci` in `frontend/`. Read the [architecture guide](../ARCHITECTURE.md).
Run `npm run verify:architecture` for the local rules and their fixture tests.
The check rejects inline JSX callbacks and view selectors in the global reset.
For each JSX warning above 100 lines, identify a useful subcomponent or record
why the block stays together. Test affected stories and gateway routes at
desktop and phone widths. Retain the selectors used for focus and responsive layout.
Run `npm run format:check` for Prettier and `npm run lint` for ESLint and design
system boundaries. Use `npm run format` to apply the [formatting rules](../ARCHITECTURE.md#code-style),
including separation around guards and loops.
The pull request job **Frontend architecture** runs the read-only checks. A repository
administrator can select this job as a required check. The workflow alone does
not configure branch protection.

Run `npm run verify:frontend` on the reference host. It checks architecture and formatting,
runs `npm run verify:design`, builds Next and compares individual results
with [the reviewed inventory](architecture/continuity/expected.json).
The inventory covers unit test names, journey names, catalog cases and story
IDs, exported visuals, board hashes, Pages Router entries and routes with separate CSS. Review any
intentional change to those identities separately. Never refresh the inventory
or visual references to make a failing run pass.

Browser discovery requires no login. To check actual outcomes, use the
[disposable gateway](../../README.md) with mock OAuth and its synthetic admin.
Set `BASE_URL`, `MOCK_OAUTH=1` and `TEST_ADMIN_PASSWORD` for that stack.
Run `npm run verify:journeys`. Keep `npm run browser` for focused runs.
Do not commit the local reports in `test-results/`.
