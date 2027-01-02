# Checking the Tea Wheel design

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

The Tea Wheel rename updates the header on 16 boards and the heading and
type sample on the Foundations board. The macOS and Linux comparisons left
boards 11 and 15 unchanged. The pixel tolerances stay the same.

The original references were reviewed against *Tea Taster · Tasting workspace and
history (1).html*. They capture production components with deterministic local
data. They measure regressions against the implementation. They are not raw
screenshots extracted from the supplied file. Revision 2 of simplify-review-and-navigation updates the shared icons, fixed wheel, history and tea lists, drawer and compact review rows. No download is needed at runtime.

| Boards | What to check |
| --- | --- |
| 1, 10, 16, 18 | Compact details with tracking above the inline measurements on the left, Selections on the right, validation in both locales, empty state and six crowded groups. Empty Save remains disabled. |
| 2, 3, 7, 14, 17 | History with funnel and bin, two library destinations with a compact document footer, undimmed Profile with Account and Settings, compact history, Black and Lemon recovery. |
| 4, 8 | Spring Mist, second infusion versus all, no selection totals, measurements only under the first row. Owner controls depend on access. |
| 5, 6 | Editable guest wheels and inline tea correction with archive controls. Board 6 uses the same raised circular bin as history. |
| 9 | Token specimens and live examples on a 1440 × 3200 page, including the archive restore icon between Edit and Archive. |
| 11, 15 | Inline staged editor and phone sheet. Access to Clear all is retained. |
| 12, 13 | English and Ukrainian 390 × 844 tasting with a 358 px interactive wheel and 44 px actions. Numbered shortcuts remain available without a manual assignment action. |
| 19 | A single read-only chip per choice alongside the review projection. Lemon occurs twice in the three detail groups. |

The paper background is shared across all routes. Boards 4 and 8 use the saved tasting scrolls with the Privacy action and centered infusion rows. Board 9 includes the spaced rating and board 19 orders the review choices by translated label.

Boards 1, 4, 8, 10, 12, 13, 16 and 18 include the three tasting views with
Full wheel selected. Check the baseline under the tabs and the borderless header. At 1440 × 900 the tabs fit within the 48 px header.
At 390 × 844 they occupy the next row and the wheel retains its 358 px
diameter. Board 5 shows the three-wheel guest landing with sample controls and numbered steps.

Use the [six Spring Mist stories](../stories/README.md#tasting-profiles) for
the plan and tower. Check infusion 1 on the wheel, manual selection of 3, then All, both languages, label toggles,
keyboard rotation, zoom and a mid-transition reversal. Use Profile Strengths
to compare explicit 4 with unset. The catalog tests check the fitted wheel,
touch gestures, narrow screens and the fallback if the canvas is unavailable.

The wordmark uses local Shippori Mincho 700 in the header and drawer, 500 elsewhere, and
headings use Lora 500. Board 5 shows the guest headline and board 9 shows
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

Celadon silk changes only the rollers on boards 1, 10, 16
and 18. Check the fine side rules, muted green rolls and brass rings against the
selected renders. The wheel area stays fixed. The previous macOS paper
alternates for boards 1 and 18 applied to the old woven surface and have
been retired. The compact phone and saved review boards keep their references.

On Linux x64, the pinned Chromium browser produced two additional sets of
wheel edge pixels on GitHub runners. [Run 52181276655](https://github.com/Antarus66/TeaTaster/actions/runs/52181276655/job/161359107098)
differed from the pinned captures at one or four pixels on seven desktop
boards. [Run 52189499165](https://github.com/Antarus66/TeaTaster/actions/runs/52189499165/job/161385619690)
differed at one pixel on each of boards 1, 10, 16 and 18, five on board 5
and two on each of the phone boards 12 and 13. Each observed difference
was one level in a single RGB channel on an SVG wheel path. The
[alternate rasters](visual/wheel-raster.mjs) record exact positions and
RGBA values. Each match requires a complete frame at the recorded size
for that board. Combinations of partial matches are invalid. Board 5 uses the selected Shino-center composition and the current Dian Hong sample. Its desktop reference keeps Citrus and Ripple pools at 27% each and Shino at 46%. The wheel faces highlight the active aromas from all eight infusions. On macOS the two reviewed glaze rasters use exact decoded frame digests. The Linux reference was captured with the pinned browser.

For a proposed visual change, rebuild Storybook and run
`TEA_CANDIDATES=1 npm run test:boards`. This writes candidates only under
test-results/boards. Check the affected images against the design, inspect
dimensions, translation, contrast, keyboard behavior and stored choice IDs,
then copy only reviewed images into references and rerun verification.
Never treat candidate generation as a successful comparison.

## Integration checks

Run `bash testing/deployment/journeys.sh` from the root for a complete
local run. It installs dependencies, starts a disposable Compose project,
rediscovers the gateway port after the flag restart and removes the project
when it exits.

CI runs Playwright shards `1/2` and `2/2` on separate runners. To reproduce
one, run `npm ci` in `frontend/`, then `bash testing/deployment/journeys.sh 1/2`
or `bash testing/deployment/journeys.sh 2/2` from the root. Use separate
checkouts for concurrent runs. Each shard compares the two lists with full
test discovery and checks every assigned result, including new cases and
repeated names. The second shard also runs the flag-on style checks.

The local pull request runner assigns capacity to reviewed browser files.
It discovers each original shard first and preserves its order. It splits
consecutive files into batches with separate reports. Each eligible test
gets its own mock OAuth identity and browser context. Other files retain
serial access, including cases with global catalog mutations. The runner
checks every reported identity against discovery. Provider transitions and
flag-on style checks retain exclusive access to their test gateway.

CI runs `npm run verify:source` and `npm run verify:output` independently.
Run `TEA_PARALLEL_CATALOG=1 npm run verify:frontend` from `frontend/` to run
both in sequence with two offline Storybook workers. The catalog and
browser suites default to one worker locally.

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

## API completion gate

Use Node 24, Git, Docker with Compose v2 and a local daemon. Run these commands
from `frontend/` after installing the locked dependencies with `npm ci`.
For an intentional contract change, refresh from the updated development gateway
first. See [generation commands](../../README.md). Never regenerate the API files in CI.

```sh
# For an intentional refresh only. Replace 8321 with the development port.
TEA_SCHEMA_PORT=8321 npm run api:generate
TEA_SCHEMA_PORT=8321 npm run api:check
npm run typecheck
npm run api:test
NEXT_PUBLIC_API_VALIDATION=strict npm run api:verify
```

Run `api:verify` **during implementation and again before sign-off**. Repeat
after changes to the candidate, including serializer behavior that leaves the
schema unchanged. The pull request job runs the same command after offline
architecture checks, lint, formatting, typecheck, unit tests and a strict build.
No admin password, external sign-in, running development server or production
configuration is needed. A configured mode other than `strict` fails preflight.

The gate runs the offline `api:test` validator examples and its own failure
controls. It then builds a new Compose project from this checkout, using
`compose.yaml` and `compose.test.yaml`, an empty environment file, a new
PostgreSQL volume and a Docker-assigned loopback port. Startup is limited to
ten minutes followed by bounded readiness checks. A blocking `api:check`
against that gateway checks the types, validators and flag constants without writing files.
The live suite uses the shared HTTP client for supported operations.
Node supplies same-origin fetch and cookies. Only the OAuth provider
is simulated. A separate direct suite checks rejected routes. The final
cases remove disposable fixtures to exercise an unavailable session and
missing current wheel, then stop this project's database to get a real
readiness 503. On exit, including failed checks, the gate removes its
project, volumes and local images.

A passing run prints the case table and writes `test-results/api-contract.json`.
Record the revision, source digest (including uncommitted tracked and nonignored
new files), generated input digest, unit result and live statuses in the change
record. A new run removes the old report and rejects source changes during the
check. Keep values, concrete URLs, cookies, credentials and raw failure output
out of evidence. A failed, missing, skipped or stale result blocks completion.

- `valid` means the matching JSON validator accepted the actual response.
  Wheel roots also pass the shared tree guard, public projections match an
  exact allowlist with and without consent, and purge errors match the expected
  field errors independently of the schema. Conflicts retain the HTTP status
  after exactly one successful problem validation.
- `empty` requires a real 204 with no representation. A discarded JSON write
  still needs a successful body check.
- `protocol` checks HTTP behavior outside the generated inventory, including
  HEAD, OPTIONS, unsupported methods and the development readers. It cannot
  satisfy a required JSON or empty operation case.
- `retired` records denied requests separately. No retired product method
  has a generated validator, response alias or success case.

To add a case, update the [reviewed operation list](api/coverage.mjs) and
[real requests](api/live/scenarios.mjs). Add a valid example and a failing
control to the offline suite too. Assert the intended field values, access,
side effects and relevant variants independently of the schema. For a removal,
verify absence in the types and validators and test the retired route's expected HTTP
behavior before retiring its positive case. Added or missing methods, statuses,
media or observations fail the gate. Run `node --test verification/api/controls.test.mjs`
for focused offline failure controls.

If interrupted by a host crash, inspect `docker compose ls`. Only for the
unique `tea-api-…` project printed by that run, use this fallback from the
repository root, replacing the project variable with that exact name.

```sh
docker compose --env-file /dev/null -p "${GATE_PROJECT:?set the disposable project name}" \
  -f compose.yaml -f compose.test.yaml down --volumes --remove-orphans --rmi local
```

### Versioned operations

Read `/api/v1/schema/?format=json` on the development gateway. This is
the authoritative OpenAPI document for 20 product operations under
`/api/v2/` and one operational GET `/api/v1/ready/`. Check the latter
with 200 and 503. HEAD is a separate protocol check. Production ingress
hides readiness, the schema, Swagger and ReDoc. See the
[gateway matrix](../../deployment/README.md#api-version-matrix).

Review the generated declarations and validator table together. Require
the same input fingerprint, exact operation IDs and literal routes before
parameters. For each method, template, status and media with a body,
verify a valid example and a deliberately invalid one. Check the intended
failing pointer. A malformed negotiated receipt ID must fail at `/data/id`.
Keep 204 checks independent of JSON examples.

| Contract | Independent examples | Real requests |
| --- | --- | --- |
| Ordinary `application/json` | [Resources](openapi/cases/resources.mjs) and [wheels and readiness](openapi/cases/examples.mjs) | [Resource operations](api/live/versioned/resources.mjs) and [current and pinned wheels](api/live/scenarios.mjs) |
| Negotiated `application/vnd.tea-taster+json` | [Data and controls](openapi/cases/vendor.mjs) | [Discovery and transitions](api/live/negotiated/scenarios.mjs) |
| `application/problem+json` | [Failures](openapi/cases/problems.mjs) | [Access, media and proof failures](api/live/versioned/problems.mjs) |

Verify all 19 product success responses in both media, including creation
and replay. Sign-out and purge are the only bodyless successes. Require
state and grant updates to return 200 and a strong tag. Exercise missing,
stale, malformed and wrong-variant proofs, including `X-Share-Revision`
rejection. Check related edits, exact replay after purge, changed-draft
conflicts and fresh confirmation for a replaced trash entry.

The [denial suite](api/live/retired.mjs) probes 15 retired v1 paths,
each with and without a trailing slash and with seven methods. All 210
development gateway responses must be local, non-cacheable 404s. Reject
redirects, forwarding, cookie changes, validator headers and database
mutations. Keep concrete targets, tokens, cookies, bodies and snapshots
out of the report. Check HTTP and HTTPS behavior separately in the
[deployment rehearsal](../../deployment/README.md).

Run the browser journeys against the current v2 build without a selector.
Require negotiated requests and zero v1 product traffic. Preserve owner
deep links, anonymous bookmarks and pending draft bytes after reload.
The [transition evidence](../../testing/transition/README.md) and
[protected release](../../testing/recovery/RELEASE.md) retain historical
dual-version coverage. Rehearse recovery with the matched older artifacts
and the populated database. Never add those earlier operations to the
current generated inventory.

### Linux visual checks

The reference selector accepts only darwin-arm64 and linux-x64. The Linux
set was captured from the unchanged UI at 9f11f9b, with
[the CI image](../../testing/deployment/browser.Dockerfile), the locked
Chromium shell and its Bookworm dependencies. All 19 pairs were reviewed
against the Mac captures. Text rasterization and line boxes vary. The single
alert-edge rounding exception has the same 7-level limit at x=25 and y=190
on Linux, y=178 on Mac. All other comparisons, Mac hashes and tolerances
are unchanged. Review the Linux SHA256SUMS in the same diff as any approved
change. CI only reads these files.

The versioned wheel picker changes the English and Ukrainian header on
boards 1, 10, 12, 13, 16 and 18. These existing T room fixtures now show
Wheel or Коло. Read-only reviews on boards 4 and 8 omit the action. On
both macOS arm64 and Linux x64 the reviewed captures differ only at rows
15–32. The original paper, wheel artwork, controls and dimensions below
the header remain pixel identical. Comparison tolerances are unchanged.

Board 9 adds the `providerLine` color sample after `scrim`. The round
sign-in buttons use it to match the outline on Google's supplied artwork.
Compared with `071ca55`, all changes are inside that one sample at x=804–946,
y=309–367 on macOS and y=293–350 on Linux. Both 1440 × 3200 captures keep
the other samples and examples in place. The comparison rules are unchanged.

Run the image from the repository root on x64, with a clean checkout.

```sh
docker build --platform linux/amd64 -t tea-browser -f testing/deployment/browser.Dockerfile frontend
docker run --rm --shm-size=1g -v "$PWD:/repo" -w /repo/frontend -e NEXT_PUBLIC_API_VALIDATION=strict tea-browser sh -ec '
  (cd verification/references/linux-x64 && sha256sum -c SHA256SUMS)
  cp -r /app/node_modules .
  node --test verification/visual/reference-host.test.mjs
  npm run verify:frontend'
```

The verification owner keeps host selection in one named function,
rejects other hosts explicitly, groups runner tests together and keeps
platform dependencies out of the product. This change adds no TS or TSX,
no components, tokens, product states, stories or routes. The existing
typed examples remain the source of all 19 boards. A missing catalog entry
fails before capture. The one-pixel regression fixture verifies that the
expected, actual and diff artifacts survive a mismatch.

Boards 3 and 7 keep their history fixtures. Open spread revision 1 uses
`3-library-drawer.png` for the two library rows and two columns of documents
at the bottom. Compare the active row, keyboard focus and 300 px drawer.
`7-account-menu.png` shows Account, Settings and the separated Sign out
action under Pat's identity. Check the right alignment, avatar outline and
undimmed page. Keep the previous `3-drawer.png`, `3-member-drawer.png`
and `7-profile.png` and their digests on both hosts. The active files are
additional reviewed references. Keep all other board mappings unchanged.

### Tea Room and Glazed Cup labels

The picker and the administrator use the stock labels Tea Room and Glazed Cup.
The earlier Minimalist name is accepted on saved editions. Only the stock labels
are mapped. IDs, selections and customized titles remain unchanged. The admin
preview reads the published artwork version and shares the gallery's predicate.

Renaming Tea Room changes the historical desktop header on boards 1, 10, 16
and 18. The reviewed 1440 × 900 candidates on macOS arm64 and Linux x64 differ
only within rows 15 through 32. The English and Ukrainian labels fit. The full
area below the header matched exactly, including the paper and wheel. The
reference checksums reflect those eight files. No tolerances changed.

### Header hierarchy and active wheel

The shared navigation bar owns the wordmark size. Check its 24 px desktop
size against the 19 px panel titles in Pages / Live tasting / Cloudy Mountains.
The wordmark steps down to 20 px and then 17 px for compact layouts.
The three view tabs stay centred. StyleGallery builds a single localized
label for the button and its accessible name. Check keyboard focus in
Organisms / Style gallery / Cloudy Mountains and the icon-only button at
320 px. Foundations / Tokens / Overview shows the new sizes.

The two header sizes keep the compact brand token available to other
consumers. The selector inherits the button font, so the prefix and name
stay together when the text wraps. The same inferred TypeScript string
supplies the label, tooltip and accessible name. The existing edition
lookup, callbacks and public types stay unchanged. ProfileWorkspace owns
the space around the tabs for both the public heading and private link.

Compare all 16 header boards and the typography samples on board 9.
Boards 11 and 15 stay unchanged. Against `e08f7720`, all product captures
match below the 48 px header on macOS arm64 and Linux x64. The older Linux
references for boards 1, 16 and 18 also differed in the Selections panel.
Separate captures at `f4936de7` reproduced those older references. The
reviewed replacements preserve the exact panel pixels from `e08f7720`.
Both macOS paper variants retain the same strip and comparison rules.

### Member history calendar

Review boards 2, 3, 7, 14 and 17 with the calendar below the filters.
At desktop width confirm an 880 px records column beside a 340 px panel.
At 390 px check the first tea and date below the inline month. The active
fixture has three sessions on 20 December and a separate outline on the 29th.
The Black and Lemon combination has zero matches. For the live contract,
inspect the three month reads and the exact-day case in the API report.
`test-results/history-month.json` records the size in decoded JSON bytes for
the 41-record fixture without storing tasting details.

### Saved tasting profiles

Review the two 432 px cards in boards 2, 3 and 7. Check the linked tea,
date, optional rating, chips, square projection and footer on each.
Board 14 keeps one 358 px column below the month. Board 19 compares
the same saved card with the detail list. Check Lemon once on the card
and twice in the list. Keep the editor, sheet and no-results references
(11, 15 and 17) unless a separate change alters them.

Open Pages / History / Square Album to compare with the selected design
without a calendar. On Spring Mist check ten chips and 23 observations.
The card has one link covering the passive preview and all chip rows.
Verify top-right alignment and full-width overflow rows in Organisms /
History album / Many Aromas. Check the desktop and phone examples with the
calendar and applied filters in place.

On desktop the three activity dots on 20 December have two observed
Chromium renderings. Five comparisons across macOS ARM and emulated
Linux x64 produced the same 23 edge pixels at x=1078–1091, y=526–528,
with a maximum channel change of two. The complete alternate frames in
`visual/history-raster.mjs` apply only to boards 2, 3 and 7 at 1440 × 900.
The dimmed drawer on 3 changes 20 pixels on macOS and 16 on Linux in
the same bounds, with a maximum channel change of one. Each original RGBA value must match
and every other pixel must stay identical. The reference-host tests
reject subsets, extra changes, other boards and other dimensions.

## Dian Hong preview review

Use **Tea views → Wheel catalog** to find **Dian Hong · Honey and malt** under Shino
and Cloudy Mountains. Compare Wheel, 2D and 3D with the approved captures linked
from the showcase design. Check 38 observations, seven links when tracing Malt,
and access to infusion 8 on a phone. Compare with the names and infusion labels
in the same state and use the same camera and locale.

Use the edition capture script to refresh the affected offline images when a
branch changes a wheel's design. Verify the current gallery displays the
corresponding localized images and sample caption. See the [capture
command](../src/design-system/Components.md#tasting-wheels) for the per-wheel filter.

The Linux guest board also accepts the complete Shino glaze raster observed in [main run 53042705410](https://github.com/Antarus66/TeaTaster/actions/runs/53042705410). The decoded frame digests bind this exception to the reviewed reference and actual image. Other differences still fail.
