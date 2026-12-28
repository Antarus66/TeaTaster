# Flowing hues verification

## Reference and base

Original checkout `tea-taster` on main at a02b5ed. Isolated integration uses `codex/parallel-integration-flow-d28` with `select-versioned-tasting-wheels` at 6328e17 and availability code through 8a39df1. The source checkout and the wheel team's branch retain their local changes. Baseline OpenSpec validation passed 37 items in main and 38 on the integrated base. The 10 original catalog tests and three Minimalist tests passed with the disposable PostgreSQL stack and Vitest jsdom environment.

| Fixture | Families | Subgroups | Unique seed keys | Fresh fruit | Artwork | Revision |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original Minimalist from `backend/tea/seed/minimalist.json` | 16 | 0 | 144 | 20 | 1 | 1 |
| [Successor](references/vocabulary.json) | 16 | 44 | 136 | 12 | 2 | 3 |

The retained keys map to the same aroma UUIDs, including sample-3-9 for Peach and bergamot for Bergamot. Resolve them on each installation. The public wheel exposes only revision and root. Full reads pair revision 3 with key minimal and style minimalist. Revision 3 was unused at this baseline. The availability migration is 0019. The publication uses the existing schema.

All vocabulary labels were compared with the English, Ukrainian and Czech study in sequence and matched the original seeds. The eight captures in design.md record the acceptance states. Expect 16 white seams and 28 internal wash boundaries. On the original live Storybook, opening Sweet blossoms and pressing Escape restored the overview on wide English and compact Ukrainian and Czech. The baseline comparison preceded the later local update recorded below.

## Ownership

One change with asynchronous tasks. The wheels owner handled publication and backend tests. The artwork owner handled SVG rendering. The model owner handled shared coordinates, eligibility and previews. The coordinator integrated the companion browser, screen usage, API and gateway checks, and owned the OpenSpec checklist. The original checkout kept the study available throughout comparison.

## Integrated implementation

The batch directory is `/Users/Andrii/Code/Pet/tea-flow-d28`. The catalog, drawing and version model were developed concurrently from d7b7b92. Each changed file had one owner. The coordinator reviewed and merged the work in `integration`. The feature branch includes the availability team's completed archive from 1882046, which advanced main during verification. The merge affected only OpenSpec. There were no conflicts. Product code is pinned at 5b2e11b. A gateway test at 033a67c waits for the selected taste to be recorded before refreshing the gallery.

| Worktree | Branch | Tip | Boundary and result |
| --- | --- | --- | --- |
| catalog | codex/flow-d28/catalog | 55e3d3d | Seed, stock upgrade, restoration, validation, locking and backend checks |
| artwork | codex/flow-d28/artwork | ea18637 | Deterministic glaze, 16 seams, responsive lettering and inspectable SVG |
| model | codex/flow-d28/model | f7fd5f3 | Version resolution, layout, gallery and profile projections |
| integration | codex/parallel-integration-flow-d28 | 5b2e11b | Companion, intensity, page integration, API cases and browser coverage |
| verification | codex/flow-d28/verification | f1d67a5 | Clean copy of the integrated commit for isolated full frontend builds |

### Publication and upgrade

The stock seed creates the original 144-aroma publication before switching the Minimalist pointer to Flowing hues. It uses existing ordered relationships and the existing publication transaction. No 0020 migration is necessary. A PostgreSQL read matched all 196 named nodes, their order, translations, colors and the 136 retained identities. Tests cover hidden alternatives, non-default Minimalist, concurrent publication, shared rows, local edits, failed writes, unsupported pairs, premium checks and a later editorial publication.

Both populated histories through 0019 passed `python3 testing/backend/upgrade.py`. A v1 draft with Lychee, history and grant survived upgrade and restore. [Rollback procedure](../../../../testing/backend/README.md#minimalist-publications) and [authority and design review](../../../../testing/backend/behavior.md#minimalist-publication-review) document the guard and expected skip. The stock restore command is `python manage.py seed_wheel --restore-minimalist-v1` with both readers installed. There is no destructive downgrade.

Both `python3 testing/backend/verify.py` and its `--strict` run passed in the worker and again on integration. Each ran 17 stages including 112 harness tests, 363 application tests, 33 without historical adapters, 181 historical HTTP requests and two seeds with 341 stable IDs. Zero failures, skips, missing or duplicate test IDs. The scenario inventory is a coverage index. The publication, request and interaction checks below provide the behavioral evidence.

### API and ownership

The development schema at port 8446 was used for `npm run api:generate` and `npm run api:check`. The generated client and validators stayed byte-identical across 26 operations. Save inputs and the service operation aliases are unchanged. Only the values of the published revision, artwork version and nested tree change. The independent v1 and v2 samples, 146 response cases including 143 JSON validators, and 22 strict transport tests passed. The strict live run logged 274 checks and 210 denials on retired routes. All paths below are under `/api/v2/`.

| Request | Observed outcome |
| --- | --- |
| GET wheels/current/ and wheels/{id}/ | 200 for current, both pinned publications, T room, Lotus folio and historical reads. Unknown ID 404. The live client checked exact tree, labels, colors and edition. |
| POST tastings/ | 201 creation and 200 exact retry for tracked Flowing hues and an untracked v1 Lychee at strength 3. Changed replay 409. Lychee, family and subgroup as v2 picks each returned 400. |
| GET tastings/{id}/ | Owner 200 on both. Signed out 403. The private lists gateway journey received 404 for another authenticated account. |
| PATCH tastings/{id}/sharing/ and GET public/tastings/{token}/ | Issue 200, anonymous and signed-in review 200 after publication changes, revocation 200 and revoked read 404. Public wheel keys were exactly revision and root. Private notes stayed absent without consent. |

### Visual comparison and interaction

The coordinator ran `npm run storybook` on 6041 and retained the live J study on 6024. Compared the visible dial at 1440 × 900 and 390 × 844 in English, Ukrainian and Czech, in overview and Sweet blossoms. In all 12 comparisons the base image bytes, 44 wash paths, 16 seam paths, subgroup names and visible radial note text matched. The study mounts two dials. Only its visible one is relevant. The permanent wheel mounts a single responsive dial. Actual SVG widths 320 and 580 showed 44 groups without radial notes. At 581 all 136 radial notes were present. The reference palette and three selections matched the [approved states](design.md). The rim, pale cup reflection, flowing boundaries, center and marked notes were inspected. Minimum measured selected contrast was 5.72 to 1.

| Approved reference | Permanent Storybook state | Result |
| --- | --- | --- |
| Both empty-en captures | Organisms / Aroma circle / Flowing hues / Empty and Pages / Live tasting / Flowing Empty | Clear swirl, no recorded dots |
| Both pool-ua captures | Overview, Phone and Pages / Live tasting / Flowing Hues | Orchid, Peach and Light honey on the original approved pigments |
| Both floral-en and both floral-cs captures | Inspection, Phone Inspection and live Sweet blossoms opened by keyboard | Active family and subgroup, wide center choices, compact pair of names, scrollable family list |

The product retains its header, panels, separate infusion controls and chips. On the desktop the live wheel fills the available 840 px slot, compared with 787 px in the study. On a 390 px phone it uses the same 358 px diameter. It records individual aromas only. The prototype's batch additions and extra page length are absent. Selection and browser panels scroll internally. The existing public legal footer remains after the fitted workspace, reachable by normal page scrolling. No extra horizontal overflow or page height was introduced by the wheel.

[Desktop overview](visuals/desktop.png) · [Phone inspection](visuals/phone.png) · [Landscape review](visuals/landscape.png)

Permanent coverage also includes Family browser, Style gallery, Profile scene, Pages / History / Flowing Guest and Flowing Guest Phone, Live tasting / Flowing Phone, Flowing Pending and Flowing Recovery, and Review / Flowing Hues, Shared Flowing Hues and Unavailable Drawing. All nine integrated live, owner and public inspection combinations at desktop, phone and 740 × 360 passed the targeted accessibility scans. A public review never requested a private draft, session or wheel. Both projected views produced the same canvas pixels before save, after save, after reload and on the shared link for both tracked and session observations. The existing T room comparisons and Lotus journeys stayed in place.

### Frontend review

| Decision | Check |
| --- | --- |
| Readability | Named wheel-version predicate, separate geometry, surface, bands, detail and controlled note actions. The larger workspace functions keep the existing panel arrangement and single form instance together. Drawing helpers split by layer and the browser splits family navigation from choices. |
| Predictability | Published identity determines artwork. One provider holds inspection only, preserves it on resize and clears it on a wheel switch. The shared editor handles touch and keyboard strength. Escape cancels the slider first. Repeated labels have one tab stop per aroma while the list is open. |
| Cohesion | The design system owns interaction, layout and gallery artwork. Tasting owns draft changes and saving. Review projects a saved tree without edit callbacks. The three localized hints use the existing translation registry. No token change. |
| Coupling | The feature imports the browser and provider from the public design system entry. Internal components use individual element and contract imports to avoid cycles. Gallery visibility and authorization remain independent. |
| TypeScript | Reviewed narrow version checks, typed props, listener disposal, geometry cache, focus targets and fixture types. No type check suppression. Architecture size advisories were reviewed with the ownership decisions above. The existing large workspace components and generated validators remain advisory. |

### Timing and recovery

The 44 subgroup activations on each layout left the original glaze image mounted. In local Chromium after initial paint, dispatch to the next animation frame with the correct selected group and visible list took a median 17 ms at both sizes. The 95th percentiles were 21 ms on desktop and 17 ms on phone. These local measurements used synthetic keyboard input. Timing on physical devices may differ.

The first visual run showed a thin strip of paper shading near the form. Repeated comparison on the untouched 8a39df1 build reproduced the same 914 and 917 pixel differences on boards 1 and 18. The full suite subsequently passed with the unchanged 19 reference images, thresholds and hashes. The offline contrast scan now waits for the selected preview and full dialog opacity at f1d67a5. This avoids measuring a frame during the entrance animation. Six consecutive checks of the preview passed. The Storybook server supplies the local gallery images. No external images were used.

The original 144-count journey assertions applied to the previous publication. Current flows exercise the 136-note wide drawing or the 44 compact group controls and list. Older stories retain the 144-count checks. The mobile gateway journey taps through a preview, resizes the same draft, selects from the well, adjusts strength, returns to the list and removes the pick. The crowded-tray journeys exercise 40 companion choices and a 41-note tracked tray across rotation. The gallery refresh test now waits for the preceding taste to be recorded, matching the draft revision guard. Three repeated runs of the isolated case passed.

The coordinator simulated the first offer of a historical wheel using the real v1 response. Subsequent requests went through the current gateway. After reload, the guest claimed the old draft through sign-in. The server created the tasting with status 201. The browser received an interrupted response and retried the same body, receiving 200. The saved private review still contained 144 choices and Lychee at strength 3.

### Final checks

- The isolated gateway on 8447 passed all 143 journeys at 033a67c, including the 100 required cases. A second gateway on 8446 passed all three style-release journeys with the picker enabled. Both used disposable data and local sign-in.
- The strict API checks passed again at 98bec88. The following change at f1d67a5 affected only the timing of the Storybook scan.
- At f1d67a5, `TEA_PARALLEL_CATALOG=1 npm run verify:frontend` passed in the clean verification checkout. This included code and architecture checks, 461 unit tests, 447 offline Storybook checks, 19 visual boards, the production build and continuity checks. No baselines or tolerances changed.

- In integration, `TEA_PARALLEL_CATALOG=1 npm run verify:design` passed after the final UI changes at 5b2e11b. After the test-only timing adjustment the repeat passed all 461 unit and 447 catalog checks. The final board stage reported the intermittent desktop board 18 difference. Three further serial runs varied on boards 1 and 18. Their diff images matched those produced by the 8a39df1 control byte for byte. The same build passed 19 of 19 with `TEA_CANDIDATES=0 npm run test:boards -- --fully-parallel --workers=2`. Serial screenshot stability remains an existing test limitation.
- All 25 affected stories listed in [the checklist](tasks.md#apply-evidence-and-cleanup) were reopened against the final Storybook build and development index. No HTTP or story errors occurred.

### Merge and local publication

The coordinator removed the four clean worker worktrees after verifying their tips were reachable from integration. The isolated test projects were stopped. Local integration ended at `6a1f5bb`. The untracked proposal in the owning checkout matched the initial committed proposal. Commit `44511d4` merged the complete reviewed tree into main, keeping concurrent local work outside the merge. The three locale files retained the separate administration edits.

After the merge, the local `seed_wheel` command advanced the existing free Minimalist from publication 4 to 5, revision 3 and artwork 2. It kept the default, three registered free wheels and administrator visibility. Minimalist and Lotus folio were visible. T room remained hidden and the three premium previews were unchanged. The original publication 4 returned the same tree, edition, timestamp and revision as before the update. The new gateway response matched the reference order, all 196 trilingual labels, all 60 family and subgroup colors, and all 136 retained aroma UUIDs from the previous publication. No production service, permissions or pricing changed.

On the running local gateway, fresh desktop and phone sessions showed the selected free Minimalist with the new artwork. Both displayed 16 families and 44 subgroups. The wide view showed all 136 radial choices. Both opened Citrus by keyboard, made Lemon reachable and kept the correct edition after reload. The local picker journey also passed with the feature enabled.

### Prototype retirement

The [task record](tasks.md#apply-evidence-and-cleanup) lists the removed studies and retained IDs. Apply repeated the approved comparisons after merging, then removed the prototypes from the owning checkout. The development server and static catalog kept all 25 permanent stories and excluded all 38 retired IDs. The two retained studies matched at 1440 × 900 in English and 390 × 844 in Ukrainian. Each accepted a family change. The remaining study uses the design system and owns only its static fixture, illustrations and local example state. Removing the discarded variants also removed their drawing injection, overview and palette callbacks from the typed study props.

### Checks after cleanup

In the owning checkout, `TEA_PARALLEL_CATALOG=1 npm run verify:design` passed lint, type checking, 461 unit tests, the static build and all 453 Storybook checks. The board stage reported the recurring difference on board 1. Two repeat runs identified board 18. The saved diffs matched the pre-merge control images byte for byte. All 19 passed on the same build with two workers, with no retries used on that pass. No references or comparison tolerances changed. The unrelated main checkout studies account for extra Storybook checks compared with the clean wheel commit.

A clean checkout of `320c7cb` ran `TEA_PARALLEL_CATALOG=1 npm run verify:frontend`. Architecture, API fixtures, formatting, lint, type checking, 461 unit tests, the Storybook build and 449 catalog checks passed. The board stage stopped on the same two known pixel differences. After confirming the diff files were identical to the control, the coordinator ran the remaining stages separately. All 19 boards passed together with two workers on the final run without a retry. The production build and continuity check passed, covering 390 stories and discovering all 143 gateway journeys. The earlier full gateway run exercised the same application code. Only Storybook studies and OpenSpec artifacts changed after merge.

No checks were waived. The serial paper rendering variation remains reproducible on the original code and is separate from the wheel. The 25 affected stories passed in both checkouts.
