# Cloudy Mountains verification

## Integration base

The wheel worktree starts at f3f05f3 on e145240, with the archived
2026-12-28 Flowing hues and wheel availability changes. A clean local
PostgreSQL seed produced versions 1–5 with revisions 1, 2, 2, 1, 3.
All 28 catalog, Flowing hues and availability tests passed, including
the original 144-aroma read, administrator access and production Tea Room
exclusion. Bare Django discovery of all 56 wheel tests failed at four
historical v1 route reads in test_czech, test_versioned_reads and test_views.
Use the repository's mixed-version harness for those reads.

### Independent catalog examples

The coordinator reserved 0021 after 0020_termsnoticedismissal. Revision 4
and the cloudy-mountains key and style were unused in the seed and readers.
On a fresh database the stock example has a wheel ID of 4 and a publication
ID of 6. These are sample IDs only. Read actual IDs from each database.

- Current alternatives include `{"id":6,"key":"cloudy-mountains","name":"Cloudy Mountains","style":"cloudy-mountains","artwork_version":1}`.
- Pinned version 6 has that edition without the option ID, its own top-level
  ID, publication timestamp, revision 4 and the stock tree. It omits alternatives
  and previews. Choosing it as default adds alternatives and previews to the
  current response only.
- An administrator row has the same descriptor with string ID `"4"`,
  `enabled: true` and `primary: false` on initial installation.
- An anonymous result includes only revision 4 and the saved root in its wheel.
- Reject either reserved field alone, artwork 2, a private revision 4 without
  the edition, a legacy edition with revision 4 and a Cloudy Mountains edition
  with revisions 1–3. Reject premium publication.

### Reference checks

SHA-256 of archived vocabulary.json and the original 1254 px painting sheet
matched both digests in design.md. The center 414 px square at (420, 420)
matches the desktop reference's mountain ridge, trees and water. Compared
the archived vocabulary to the fresh revision 3 database by seed and UUID.
All 16 family and 44 subgroup captions, order and pigments, 136 unique
aromas (12 Fresh fruit), English, Ukrainian and Czech captions and all 17
nonempty membership aliases matched. The reference detailed angles clockwise
from noon are Lemon 19.280649° and Orchid 5.893550°.

## Catalog implementation review

The wheels feature owns the new edition in commits 89e215f and 626c09c.
The local runs found no design exceptions. The existing model discovery,
admin registration, tasting ownership and grant routes remain in place.

1. Single responsibility. In `tea/features/wheels/`, `validators.py`
   validates identity and `services.publish_wheel` freezes a composition.
   `seeding.mountains.add_cloudy_mountains` is the one-time setup step.
2. Open/closed. `types.py` and migration 0021 register the free choice.
   Existing default and availability controls use the published options.
   No edition-specific branches are needed in tasting saves or grants.
3. Substitution. `seed_wheel` and `publish_wheel` lock Head before Wheel
   within atomic writes. Parallel setup produced one publication.
   An injected failure rolled back both the new wheel and its links.
   A conflict or custom membership skips the addition with a warning.
4. Interface segregation. Anonymous shares expose revision and root only.
   Current reads carry offers, pinned versions keep their own identity,
   and administration requires an active staff superuser and CSRF.
5. Dependency inversion. The setup command and publication service call
   the same wheel rules without an HTTP request. The availability tests
   cover the separate HTTP permission and CSRF checks.
6. DRY. `verified_stock_groups` checks the existing Glazed Cup membership.
   Both editions use one set of families, aromas and aliases. The new
   publication adds wheel links and preserves every existing node UUID.
7. KISS. `publish_wheel` reads ordered groups and choices in bulk, then
   builds and validates the tree in memory. A repeated seed returns the
   existing publication without rebuilding it. No reader needs an extra
   catalog lookup.

`test_mountains` exercises reserved fields, rejected hierarchy, custom
edits, key collisions, retries, parallel initialization and independent
republishing. `test_availability` verifies administrator access, simultaneous
edits, hiding choices, production exclusions and the original pins.
For a rollback, first choose another enabled free default if necessary,
then disable Cloudy Mountains under Wheel availability. Retain its versions,
relationships and revision 4 reader so pending saves and old grants work.
Re-enable the offer to restore selection.

`python3 testing/backend/upgrade.py` passed on populated data. It checked
four tastings, two grants, the original draft and receipts, all 341 catalog
rows and the two independent 196-node publications. The read-only rollback
kept the versions, grants, receipts and generations. The root
`python3 testing/backend/verify.py --strict` run passed 112 harness tests,
377 application tests and 33 without historical adapters, with no skips.
It checked 181 historical requests, 133 routes, 17 v2 resources, 27 schema
operations and two stable seeds. Earlier lint findings were corrected in
626c09c. The scenario inventory is not evidence of runtime behavior.

## Shared drawing

The shared publication model distinguishes options, a complete private pin
and public revision-only reads. The wheel model owns spacing and projection
angles. The design system owns the local center asset, typed lettering,
shared inspection targets, preview, profile scene and availability rows.
No token or schema definitions changed.

- Storybook at 6081 rendered the permanent stories listed in frontend/stories/README.md.
  Inspected the wheel at 1440 × 900 and 390 × 844 in English, Ukrainian and
  Czech. Confirmed one fixed image at each size, including after inspection,
  and an empty paper well after a simulated image error. Compact at 620 px
  showed 44 groups without leaf targets. At 621 px all 136 returned.
- Chromium exercised Enter, Escape, focus, touch, mouse, hold and cancel,
  recorded markers and resize in all three languages. The detailed light
  washes use Quiet's RGB mix and opacity. Morning mist's larger well,
  soft mask, text positions and family spacing match the selected study.
- Profile and tower rendered 32 fixed occurrences. Camera movement under
  reduced motion kept the points. A dispatched context loss exposed the
  unavailable message and Retry restored all 32. Tests check the measured
  Orchid and Lemon angles and infusions 1 and 3 without a connecting wash.
- Desktop and phone availability and gallery previews showed the single
  local painting. Chromium checked one to four available choices, no
  horizontal overflow, static phone behavior, hover animation, reduced
  motion cancellation and Escape focus return. The four desktop cards fit
  in one row on wide screens and wrap within the free section.
- Shared unit tests passed 97 checks in 16 files, including separate parity
  for legacy rings and both three-level faces. npm run typecheck and
  npm run verify:architecture passed after separating publication validation
  from layout and giving each lettering component its own visual file.
  The architecture checker reported 158 advisory warnings and no errors.

## Page integration

The [Storybook guide](../../../../frontend/stories/README.md#cloudy-mountains)
lists the permanent story IDs. Chromium inspected 17 page examples locally
with English, Ukrainian and Czech labels. The 1440 × 900 live overview used
an 840 px SVG and showed Orchid, Peach and Light honey. At 390 × 844,
the SVG used 358 px and the list showed the current group. The guest Home
preview opened the 12 Fresh fruit notes. The four-choice picker switched
from Glazed Cup. Guest, member, disabled and unavailable decisions, pending
save and retry, owner filter, anonymous inspection, both projections and
the incomplete private edition fallback all rendered.

- Readability. Home and LiveWorkspace select a named drawing and use its
  shared compact threshold. Lettering, the center image and group targets
  have separate components. The subgroup component keeps the marker and
  text with their hit area to prevent drift.
- Predictability. `switchWheel` preserves compatible UUIDs, infusion
  assignments, strengths and hidden values across a round trip. A pending
  request stays locked. Only recovery writes back a retired legacy offer
  removed from a cached menu. Invalid pinned metadata still fails.
- Cohesion. Tasting owns draft recovery, review owns private detail and
  sharing retains its public field selection. A malformed owner wheel
  yields the existing missing-wheel message and keeps the tea and groups.
  The public fixture supplies exactly the public fields.
- Coupling. Consumers use the shared wheel model and design system. The
  components use existing contexts for the session, inspection and flag
  decision. No new network effect, API field or feature flag was added.
  Home retains its stale-response guard. No new imports cross feature
  boundaries. New folders stay within the seven-file rule.

The TypeScript review checked narrowing from untrusted options and tree
nodes, the drawing union, callback availability and the review owner
boundary. `npm run typecheck` passed. `npm run verify:architecture` passed
on 750 sources with 157 advisory warnings and no errors. An earlier parallel
architecture run timed out during the formatter test. A full frontend
unit run passed 535 of 538 tests. The two timeouts and one invalid public
fixture were resolved by a serial run of both affected files after removing
a leaked timeline ID. All 14 tests in those files passed.

Gateway coverage in the integrated candidate uses
`frontend/browser/tasting/mountains.spec.js` for compatible switches,
phone inspection, private and public pins and revocation.
`tasting/availability.spec.js` covers administrator changes,
`tasting/intensity.spec.js` covers tracked and session values during offline
edits, guest claim, rejection and exact retry, and `profile/styles.spec.js`
and `profile/style-release.spec.js` cover gallery interaction and release
decisions. Integrated gateway outcomes are recorded separately.
