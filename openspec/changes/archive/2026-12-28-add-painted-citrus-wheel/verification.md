# Citrus implementation review

## Candidate and release boundary

The local integration branch is `codex/parallel-integration-ct28`. The source checkout was at `1882046`. The batch advanced to `e145240` to include Flowing hues, historical readers and the existing catalog controls. Compare Citrus alone with `git diff e145240..codex/parallel-integration-ct28`. The catalog, wheel and profile work came from `d98d59f`, `8200fe7` and `04ac191` respectively. The combined application was verified at `98762db`.

The initial staging run kept Citrus hidden. The approved free offer below supersedes that staging decision. The default, active offers, feature flags, grants and production settings did not change. Only disposable local data was used to enable it, choose it as default, republish and withdraw it. A release needs a separate decision. If Cloudy Mountains is combined with this branch, retain both edition registrations and reconcile the sibling migrations before migrating. Citrus uses revision 5 and migration `0022_citrus` on top of `0020_termsnoticedismissal`. Revision 4 is reserved for Cloudy Mountains.

## Catalog and data

- The wheels team owns `initialize_citrus`, invoked by `seed_wheel`. It locks the head before the wheel in one transaction. New editions use the free catalog’s existing availability rule. Subsequent seeds preserve administrative edits. The verified seed contains 16 families, 44 subgroups and 136 distinct aroma keys, including 12 fresh fruits. The category nodes are independent and the leaves reuse existing UUIDs. The order, English, Ukrainian and Czech captions and pigments match the [approved vocabulary](references/vocabulary.json).
- Superusers retain availability controls. Owners retain access to an exact pinned edition. Shared reads expose just the revision and root for the wheel. The [backend review](../../../../testing/backend/behavior.md) covers the seven design questions, lock ordering, query budgets and caller boundaries.
- An early guard rejected a legacy pinned appearance. `fd6d251` narrowed the check to conflicting Citrus identifiers, and the historical and invalid-pair tests passed together. `d98d59f` blocks reversing the availability schema after publication. To withdraw, first select another default if necessary, hide the entry and retain the current schema, publications and compatible readers.
- The initial default backend run hit a PostgreSQL connection timeout and the process limit under host contention. The identical gate passed via `python3 testing/backend/verify.py --strict`. It covered 112 harness tests, 377 Django tests, 33 active-only tests, 181 historical requests, 133 routes, 17 v2 resources, 27 schema operations and 22 application migrations. No tests were skipped. Two seeds preserved 401 IDs. The populated upgrade and read-only rollback passed with six versions, previous receipts, pending drafts, owner and shared data. Isolated PostgreSQL storage used a temporary memory volume.

## Frontend review

| Decision | Owner and rationale |
| --- | --- |
| Readability | The shared wheel model names each revision and owns common weighting. Citrus has separate margins and a 620 px compact threshold. The family SVG keeps the wash and hit target under one angle. The label helpers handle curved names and upright radial lettering. |
| Predictability | The pinned edition controls rendering. Public views can resolve revision 5 alone. Compact browsing, locale and filters never change the wide measurement coordinates. A missing rating stays absent even when drawn at radius four. |
| Cohesion | The design system owns the print, versioned pigments, family browser, gallery and both projections. The selected fruit tile is bundled locally with provenance in the print component. Losing the image preserves the paper and hit targets. No global palette, regenerated CSS or old visual reference needs a change. |
| Coupling | Live tasting owns draft writes. Review and sharing pass read-only data. All three views reuse the same selection, panel, camera and intensity controls. The 3D painter joins consecutive populated layers and leaves infusion gaps open. |

The TypeScript review covered narrowed edition checks, public versus private trees, optional intensities, stable IDs, typed stories and shared projection inputs. Runtime validation rejects a mismatched key, style, revision or artwork, missing private edition and non-leaf picks. The API vocabulary and generated pair are unchanged. The architecture checker reports advisory function size warnings, including the SVG family layer. Its drawing and local inspection target share the same family position.

## API evidence

The development gateway served the integrated backend from the batch worktree. Both the implementation run at `78dccb6` and the final application run at `98762db000c67e7b1b32415c4af538d3e1ff6a70` passed strict verification. The latter completed on 2026-12-28 at 20:35:25 UTC. The source fingerprint was `e095a2a32758cb3a0df74b402672f01808a88ade742d2616e7da9e1f7583a7cd` and the pair input was `c45fd36473cd6c6d4a714e4b128ff1cd46765b40e4efbdf72041153a3d3755e9`.

`npm run api:generate` and `npm run api:check` left the pair clean. `npm run api:test` passed 152 cases including 148 JSON validators, plus 22 strict transport tests. `npm run api:verify` passed 15 control tests, 306 real requests and 210 retired-route denials. The [Citrus exercise](../../../../frontend/verification/api/live/versioned/citrus.mjs) covers these 22 requests.

| Feature | Strict cases and HTTP status |
| --- | --- |
| Catalog | citrusAlternative 200, citrusPinned 200, vendor-citrusPinned 200, citrusDefault 200, vendor-citrusDefault 200, citrusMismatched 404, citrusWithdrawn 200, citrusHistorical 200 |
| Save and replay | citrusTeas 200, citrusSubgroup 400, citrusForeign 400, citrusSave 201, vendor-citrusReplay 200 |
| Review | citrusOwner 200, vendor-citrusOwner 200, citrusDenied 403 |
| Sharing | citrusGrant 200, citrusIssue 200, citrusPublic 200, vendor-citrusPublic 200, citrusRevoke 200, citrusRevoked 404 |

## Interaction and visual review

The approved full face and Orange peel pair were compared in desktop and phone layouts. The production shell retains its own navigation, tracking controls, family selector, table order and sharing footer. The printed fruit, translucent lobes, strength rings, height gaps and ribbons follow the selected studies. On small screens the rim text in projections is fine. The table and zoom controls provide precise inspection.

- The development Storybook review covered 18 combinations of wheel, profile and 3D across English, Ukrainian and Czech on desktop and phone. English and Ukrainian checks included automated accessibility scans. A further 48 checks covered 320 and 1440 px layouts, live, pending, guest, saved, shared, gallery, administration and component states. Selection preserved the wheel dimensions.
- The six-infusion fixture contains 33 observations across 10 aromas. Keyboard and touch checks traced Mandarin at 5, 4 and 2, checked unset Wet stone in infusion 5, retained the active tab and trace, changed labels independently, rotated, zoomed and reset the camera. Reduced motion, interrupted transitions, paper without fruit and a missing canvas retained the expected fallback controls.
- Gateway checks used simulated local sign-in and real API traffic. All 51 enabled-configuration cases passed across tasting, profile, review and sharing. One sign-in timeout passed on retry. Three additional picker-off checks passed with the session flag verified false. The Citrus journey withdraws the offer, reloads the draft, saves Mandarin in infusions 1 and 3, then checks the wheel, profile and 3D for both the owner and an anonymous visitor.

## Verification and handoff

The standalone `npm run verify:design` run passed 510 catalog checks and timed out on two header hover screenshots. Both unchanged checks passed on retry. The full `npm run verify:frontend` run passed the 40 architecture tests, 532 unit tests, all 512 offline catalog checks including both hover cases and all 19 visual boards without replacing baselines. This run used the final versioned palette. A prior test process had cached an earlier global palette during refactoring. The final token pair matches the baseline. Earlier attempts also encountered a formatting test timeout during heavy machine load.

The initial batch retained the proposal and prototype directories for final comparison. The [handoff](tasks.md#6-prototype-handoff) records the permanent IDs. The implementation and release remain separate.

The local main branch advanced during verification. A separate merge rehearsal with `df2c4a1` resolved overlaps in `AromaCircle.tsx`, `StyleGallery.tsx`, `appearance.ts` and `appearance.test.ts`. Preserve the Citrus bounds and gallery key alongside the granted live style controls and their reset tests. Lint, type checking, formatting, 86 focused tests and eight browser-rendered stories passed there. Three historical parity tests needed an isolated retry under load. The subsequent flag change at `d27b3e1` left those four files unchanged. The primary Citrus branch excludes these concurrent changes.

The optimized Next.js build and coverage continuity check passed on the primary branch. Continuity discovered 153 browser tests. The 54 gateway checks above are the affected journeys executed for this change. The separate rehearsal at `9ce1b29` applied the same four resolutions on `d27b3e1`. Its lint, TypeScript, formatting and all 86 focused tests passed together. No local main reference was changed by the batch.

## Orange peel segment refinement

The design system owns the Citrus drawing and gallery preview. The shared profile model supplies the measured points and uses them as label anchors for Citrus. Other editions keep their existing contours. This change leaves the chart controls, source studies, tasting records, API and full wheel intact.

| Review | Decision |
| --- | --- |
| Readability | The 2D painter fills one segment per observation. The five strength guides and point targets remain. No common outline, segment strokes or interior lines cover the fills. |
| Predictability | Each 3D strand meets the corresponding position on two segment edges. It stops if the next infusion or that aroma is missing. A selected trace follows the same measured tips. |
| Cohesion | The two projections and the moving gallery preview use one segment definition. The 3D renderer builds its surface and cross sections from the same cubic curves. |
| Coupling | The projection code uses the existing camera, selection and palette. There is no separate gallery geometry or screen-specific copy. |
| TypeScript | The helper takes typed vertices and projections. The local segment type is inferred from its constructor. The two stories reuse the typed review fixture. |

Development Storybook checks covered `templates-citrus--orange-peel-profile` and `templates-citrus--orange-peel-3-d` with 33 observations, plus `organisms-aroma-circle-citrus--empty`, in English, Ukrainian and Czech on desktop and phone. The new `templates-citrus--individual-segments` and `templates-citrus--segment-mesh` stories show Mandarin in three consecutive infusions and Jasmine with a gap. The `organisms-style-gallery--citrus` preview cycled through the flat profile, 3D and back to the wheel.

The 25 focused tests passed. Browser checks covered keyboard and touch tracing, a missing intensity, independent labels, zoom, rotation, interrupted camera movement, reduced motion and canvas fallback. Automated accessibility scans ran in English and Ukrainian. All 13 affected gateway journeys passed, including draft recovery, save, reopen and authorized public review. The disposable gateway and its data were removed.

On the standalone branch, `npm run verify:design` passed lint, types, 534 unit tests and 513 of 514 catalog checks. The phone header hover screenshot timed out waiting for the original pixels to return. Both header widths passed on retry. One initial Ukrainian desktop comparison differed by one color step on 917 pixels in the left panel. All 19 boards passed together with one worker. References and tolerances stayed unchanged.

On the combined branch at `ba3f7aa` plus this change, the formatting test timed out under load before passing with one Vitest worker. `npm run verify:frontend` passed the 40 architecture tests, source checks, 535 unit tests and all 522 catalog checks. The board step stopped at the identical Ukrainian desktop pixel difference. Running the remaining steps separately passed all 19 boards with one worker, the optimized production build and coverage continuity. The latter discovered 154 browser journeys. The 13 affected journeys above were the ones executed for this refinement. Both branches passed strict change validation and all 37 OpenSpec checks. Prototype handoff remains in the source checkout.

## Shared Citrus surface

The design system owns the 3D drawing in `profile/projection/citrusSurface.ts` and the choice of overview or trace in `profile/styles/citrus/index.ts`. The shared profile model owns the contours and their correspondence in `geometry/index.ts` and `geometry/wash.ts`. This replaces the separate tubes in the overview only. The flat drawing, chart controls, data, API, publication and release settings are unchanged.

| Review | Decision |
| --- | --- |
| Readability | The overview draws a continuous surface and a perimeter for each populated layer. The trace draws only the selected aroma's own mesh. |
| Predictability | Each leaf tip belongs to its layer perimeter. The mesh follows fixed angles in the wheel as the camera moves. Entirely missing infusions break the surface. A missing note breaks only its individual trace. |
| Cohesion | The model reuses the wheel's smooth contours and radial interpolation. The common surface and individual segments share the cubic thread drawing. |
| Coupling | The gallery, owner and public views use the same renderer. No additional hit targets, local palette or data formats were introduced. Other editions keep their existing cross sections. |
| TypeScript | Each thread has two readonly vertices. Selection narrowing distinguishes tracing from an isolated infusion. The story uses the existing typed review fixture. |

The focused run passed 35 tests, including a change of every aroma between adjacent layers. The new `templates-citrus--changing-aromas` story shows one mesh across three populated infusions. Tracing Jasmine isolates readings on the first and third without connecting them. The 33-point `templates-citrus--orange-peel-3-d` example was also inspected after rotation, alongside `segment-mesh`, `untracked` and `infusion-gaps`.

A fresh Storybook render from `31e793c` matched all 12 flat captures byte for byte across English, Ukrainian and Czech, desktop and phone, with all aromas and with Mandarin selected. This resolved a stale Czech phone capture with an incomplete wheel. The six full-wheel captures also matched. The moving gallery preview returned to the wheel on pointer exit. Keyboard, touch, independent labels, zoom, reset, interrupted motion and unavailable canvas checks passed. English and Ukrainian automated accessibility scans reported no violations on the tested views. All 13 affected gateway journeys passed, one after retrying a simulated sign-in timeout. The disposable gateway, data and temporary comparison server were removed.

The standalone `npm run verify:design` passed lint, type checking, 535 unit tests and 514 of 515 catalog cases. The phone hover screenshot timed out waiting for the inactive header to reappear. Both widths passed on retry and all 19 boards passed with a single worker. On the combined branch `npm run verify:frontend` passed 40 architecture tests, source checks, 536 unit tests and 522 of 523 catalog cases before stopping at the desktop variant of that same hover check. Both header checks passed together in isolation. No screenshot references, thresholds or test timeouts changed.

For the combined branch rerun, Playwright merged the two isolated header checks and the remaining 521 checks into one report with all 523 passing. All 19 visual boards passed with one worker. The optimized build and continuity check passed, covering 536 unit results, the catalog and board results, and discovery of 154 browser journeys. The 13 affected browser journeys above were the ones executed. Both branches passed strict change validation and all 37 OpenSpec checks. Source-only prototype handoff remains separate.

## Free catalog and final handoff

The approved free offer replaces the hidden staging configuration. The first
publication is enabled. Repeated seeding leaves the default and any explicit
withdrawal alone. Existing picker decisions and premium authorization are
unchanged. Deployment and any public release remain separate.

The wheels feature owns the seed, publication and availability checks. See
the seven decisions in the backend review above. Migration `0023_citrus_shino`
joins both histories and refuses destructive rollback before either side is
unapplied. The populated upgrade covered both source histories, 461 catalog
rows, saved sessions, links, draft, translations, replay and read-only rollback.
The final backend gate passed boundaries, HTTP, migrations, 112 harness tests,
378 Django tests and 33 active-only tests. There are no new exceptions.

The design system owns the gallery, wheel and profile renderer. The tasting
workspace supplies the pinned data and selection. Readability comes from the
dedicated Citrus style folder. The same key and revision checks make the
appearance predictable. The profile model keeps the shared mesh with the
measurement geometry. Catalog visibility remains independent of rendering.
TypeScript checks cover narrowed styles, live versus review placement and
the typed hover argument shared with the Ripple renderer.

- The development schema generation and comparison left the generated pair
  unchanged. The final strict run at `1f6738db` used source
  `ccfb5c6fbf2c136dfae65bd212755fe0d1691a7ecc9b85d86adedf726a8a87f8`.
  All 307 cases and 210 retired route denials passed. The ordinary and
  negotiated responses include Citrus. The withdrawal check excludes it
  while retaining readable pinned versions. The local contract tests passed
  152 response cases and 22 strict transports.
- The 16 gateway journeys covered availability, withdrawal, restore, live
  profiles, saving, owner and public review. With the gateway's actual picker
  setting, a guest selected free Citrus, recorded Mandarin at 5 and reloaded
  with the same wheel and intensity. The administrator's default did not move.
- The first design run crossed a Ripple update and missed that example and
  two header screenshots. The complete frontend rerun passed the same design
  checks including those three cases. It passed 592 unit tests, 570 catalog
  checks and 19 boards with existing baselines. The optimized build and
  continuity checks passed.
- Storybook on desktop and phone covered the wheel and both projections in
  English, Ukrainian and Czech. Keyboard, touch, accessible names, traces
  and the animated picker preview were checked. All 31 permanent IDs in the
  handoff resolve. The source catalog lost only the two temporary Orange peel
  IDs. All 20 Quiet and Painted studies were retained, including Painted
  Citrus. The comparison images were retained. The temporary source and
  earlier untracked draft were backed up outside the project during Apply.

## Installed default

After the free publication, the administrator selected Citrus for the local
installation using the existing default selection service. This choice lives
in the catalog. It does not change the setup for fresh installations.

Fresh guest sessions on desktop in English and on a phone in Ukrainian
opened Citrus and marked it free and in use. The full wheel had 136 aromas.
Both Orange peel views showed 12 measurements across three infusions when
all infusions were selected. A separate Shino draft reopened on Shino with
its saved strength of 4. The default change preserved visibility, wheel
versions and the distribution of saved tastings across those versions.

The isolated API withdrawal check now returns to the wheel that was current
when the scenario started. It no longer assumes a specific stock default.
The strict gateway suite passed all 307 cases and 210 retired route denials.

## Combined catalog recheck

After the [Shino catalog migration](../2026-12-28-add-shino-wheel/verification.md#combined-catalog-verification)
in `b316acac`, new guest tastings on the local installation opened with
Citrus marked free and selected on an English desktop and a Ukrainian phone.
A separate Shino draft reopened with Lemon at strength 4. The installation
kept its Citrus default.
