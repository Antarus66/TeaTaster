## 1. Shared contract

The coordinator owns the shared contract before task groups 2 through 4 start.

- [x] 1.1 Add typed optional edition, wheel option and workspace contracts. Verify the approved isolated prototype and typecheck legacy consumers.

## 2. Publication and persistence

The catalog worker owns backend wheels, migrations, tastings admission and their tests. Work independently of groups 3 and 4 after 1.1.

- [x] 2.1 Store reusable wheel, family and aroma relationships, publish stable editions, migrate and seed repeatably, and support staff selection of one free default. Test upgrades, shared IDs and publication invariants.
- [x] 2.2 Serve current free alternatives, pinned artwork and private review metadata. Reject unauthorized new premium saves, preserving retry and private historical reads. Test versions, authentication, rollback and compatibility.

## 3. Shared design system

The gallery worker owns design-system rendering, controls, localized gallery strings and their component stories and tests. The agreed props enable independent work after 1.1.

- [x] 3.1 Implement the approved three free and three preview cards, responsive and hover behavior with static fallback and localized accessible controls. Verify the component in Storybook.
- [x] 3.2 Render Minimalist, T room and Lotus folio across the three views and preserve historical artwork independently of access. Integrate the shared workspace and result after 3.1. Test drawings, labels and review behavior.

## 4. Editable drafts

The tasting worker owns tasting feature code and its tests. Reconciliation can proceed after 1.1. Wire screens only after the shared interface is available.

- [x] 4.1 Persist edition switches by stable ID across assignments and intensities. Test recovery, no overlap, failed reads, stale drafts, pending submissions and undo.
- [x] 4.2 Connect the live workspace to free wheel options and pinned reads, preserve unrelated form fields and surface passive undo. Cover the integrated feature with permanent stories and tests.

## 5. Contracts and integration

Coordinator serializes generated files, gateway fixtures and verification after the owning groups deliver.

- [x] 5.1 Regenerate types, validators and flags against the development API and verify current and pinned wheel examples with api:check, api:test and strict api:verify.
- [x] 5.2 Verify tasting create, replay, detail and sharing privacy through independent cases with api:test and strict api:verify after generation and again at completion.
- [x] 5.3 Exercise gateway selection, flag states, save, historical review and regression cases on isolated services. Run backend checks, verify:frontend, verify:design and OpenSpec validation. Document decisions, ownership, reviews and any gaps.
- [x] 5.4 Compare production stories with revision 4 at desktop and phone sizes. Following verification, remove only the temporary WheelPickerPrototype files, recheck the catalog, run final checks and record results.

### Verification notes for 5.4

The comparison ran in `/Users/Andrii/Code/Pet/tea-wheel-d28/integration` on Storybook 6048 with the selected revision from `b9c70da`. The [desktop](visuals/comparison-1440.png) and [phone](visuals/comparison-390.png) pairs show the approved study first and production second for English and Ukrainian. Three free and three premium cards measure 245 × 245 at 1440 × 900. At 390 × 844 the cards remain 340px wide horizontal rows. Hover ran through profile, tower and wheel on the illustration and stopped on exit. [Production examples](visuals/review-overview.png) show removal, saved Minimalist and Lotus, and historical premium access.

Before removal, `npm run verify:design` passed 439 unit tests, 417 catalog checks and 19 macOS boards. Linux x64 passed 19 boards. Gateway checks covered the on and off decisions, portal dismissal, keyboard and phone input, hover, loss and undo, admin publication, private access, and a real switched save and reload. The application preserves the production workspace behind the dialog.

Removed only `frontend/stories/WheelPickerPrototype.stories.tsx` and its exclusive `frontend/stories/WheelPickerPrototype/` directory, including `pages-prototypes-wheel-picker--d`. Kept the approved screenshots. No copy of this temporary study remained in the source checkout. Permanent coverage includes `pages-tasting-wheels--desktop`, `--phone`, `--lotus-folio`, `--legacy-draft`, `--removed-aromas`, `--restore`, `--preview-only`, `pages-history--minimalist-guest`, `pages-review--saved-minimalist`, `--saved-lotus` and `--former-premium`.

After removal both catalogs listed 357 entries with no temporary picker ID. All 439 unit tests, 416 Storybook checks and 139 gateway journeys passed, plus ten journeys with the flag enabled. The integrated production build and continuity check passed. The macOS board stage needed a separate rerun for an intermittent one-level difference beside the form. Both checkouts passed 19 of 19 comparisons using separate workers. See the [review and verification record](evidence.md) for individual results, limitations, strict API fingerprints and corrected findings.
