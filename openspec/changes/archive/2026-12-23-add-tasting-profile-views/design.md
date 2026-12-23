# Design

## Context

See [the proposal](proposal.md) and [profile requirements](specs/tasting-profiles/spec.md). LiveWorkspace currently reads a local draft and its pinned tree. Result and ReviewWheel render an owner or public result from a saved tree. The owner supplies actions separately. PublicReview runs outside session and draft providers. Keep those data and permission boundaries.

### Merged application baseline

Use the approved study for composition, tracing and motion. The application at `8c0497b9bafb2e700aaba8f85512e21dea4eee05` supplies the current controls and artwork. The prototype checkout below predates these changes.

| Merged behavior | Integration rule |
| --- | --- |
| Per-occurrence intensity, `44ecbfb` | Read the sparse maps already present on drafts and review groups. Reuse the slider, localized strength descriptions and chip markers. No pending intensity dependency, data migration or server change. |
| Wheel paper, `ba89e1a` and `089b723` | Retain Deep grain on the coloured outer and category bands and the pink character semicircle. Keep the existing mask, underlying fills and pointer handling. |
| Header, `993227b` and `64bf32d` | Keep the bold Shippori Mincho wordmark and drawer links, the public language-only header and the live hint. Preserve the surrounding navigation and account actions. |
| Selected sectors, `8c0497b` | Use the continuous selected path through the extended tip. Selection changes the rim geometry independently of a point’s measured strength. |

Follow the [current wheel requirements](../../../specs/tasting-wheel/spec.md), [live editing requirements](../../../specs/aroma-tasting-layout/spec.md) and [shared controls](../../../../frontend/design-system/Components.md#aroma-intensity). Keep the 12 reference captures unchanged as the record of the selected design.

### Approved reference

**Tea Profiles B, revision `b2ebb92b16d6`**, approved after restoring the native badge panel. The canonical story is `pages-prototypes-tea-profiles--b`. The table lists sibling states of this same design under `Pages/Prototypes/Tea Profiles`. Each ID below follows `pages-prototypes-tea-profiles--`.

| State | Story suffix | Desktop, English | Phone, Ukrainian |
| --- | --- | --- | --- |
| Current tasting · Full wheel | [`full-wheel`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--full-wheel) | [1440 × 900](references/live-wheel-1440-en.png) | [390 wide](references/live-wheel-390-ua.png) |
| Current tasting · Taste profile | [`third`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--third) | [1440 × 900](references/live-profile-1440-en.png) | [390 wide](references/live-profile-390-ua.png) |
| Current tasting · 3D | [`b`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--b) | [1440 × 900](references/live-3d-1440-en.png) | [390 wide](references/live-3d-390-ua.png) |
| Saved review · Full wheel | [`review`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--review) | [1440 × 900](references/review-wheel-1440-en.png) | [390 wide](references/review-wheel-390-ua.png) |
| Saved review · Taste profile | [`review-profile`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--review-profile) | [1440 × 900](references/review-profile-1440-en.png) | [390 wide](references/review-profile-390-ua.png) |
| Saved review · 3D | [`review-tower`](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--review-tower) | [1440 × 900](references/review-3d-1440-en.png) | [390 wide](references/review-3d-390-ua.png) |

The phone captures show all content at a 390 × 844 viewport. Some extend below the fold. Use them for composition and panel order. In the application, retain viewport fitting, native scroll regions, actual navigation, tea fields, save and review permissions. The prototype’s Review and Resume buttons only simulate changing the example context. Do not mount them in production. Its fixed-radius examples predate the final five-level rule below. The unscored reference supplies contour proportions. The model below sets the distance and keeps missing scores unset.

The original study checkout was `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, study source HEAD `acc7a8739599af1f1b466329276e1d86b295d82f`. The original research catalog lives **outside Git** in `/Users/Andrii/.codex/visualizations/2026/12/23/01a2a28a-5f6f-7850-9268-a7f6ecbdce9d/projections/complete/frontend`. Its exclusive files are `stories/TeaProfilesPrototype.stories.tsx` and `stories/TeaProfilesPrototype/{Study.tsx,WheelSelections.tsx,data.ts,draw.ts,annotations.ts,stage.ts,style.module.css}`. From that helper directory the sorted source digest from `LC_ALL=C shasum -a 256 ../TeaProfilesPrototype.stories.tsx * | shasum -a 256` is `b2ebb92b16d6b0614b2b24b2bbbf8d65a961794023d0adde16ce27075092f955`. The same story includes `empty`, `sparse` and `many`. The nine exports represent one decision.

**Retain this research.** The owner wants to revisit all explorations, including earlier directions. Keep the entire original study, its nine story states and all helpers, shared fixtures, exports and intermediate experiments through implementation and archival. The [prototype collection](../../../../design-handoff/prototypes/tea-profiles/README.md) records the dedicated research branch, source map and offline gallery. This exception is specific to tea profiles. Only permanent examples belong in the application's Storybook.

## Goals / Non-Goals

- A single immutable set of measured points drives outlines, shading, projected labels, hit testing and the table across both routes.
- The same observation has the same local coordinates after saving, switching languages or filtering. Preserve identity even if translated labels collide.
- Keep all navigation transient. Introduce no intensity source, editor, derived average, schema, external asset service, comparison mode or separate history route.

## Decisions

### Separate recorded values from plotting defaults

The [observation contract](../../../specs/tasting-storage/spec.md#requirement-optional-intensity-in-observation-groups) is implemented. `Pick.intensity` is nullable, and `GroupData` in `backend/tea/tastings.py` returns populated maps keyed by picked outer-leaf IDs. Both owner and public records already contain what the viewer is permitted to see. Consume these values through the existing frontend models. Reuse the type `Intensity = 1 | 2 | 3 | 4 | 5` from `frontend/design-system/contracts.ts`. Keep `SliderPosition`, which also includes zero, inside the editor.

| Boundary | Producer and consumer |
| --- | --- |
| Pinned wheel | `layout(tree)` supplies the ordered outer leaves and spans. Use IDs for joins and version labels and colours for presentation. |
| Recorded observations | Live and review adapters each return the complete, ordered set of visible groups. Each group carries its actual optional number, picked IDs, optional sparse strengths and available measurements. Retain inner choices for summaries. |
| Scene | Geometry consumes all observations and produces one point per selected outer occurrence with group identity, leaf ID, optional recorded intensity, effective level, angle, radius and height. It supplies contours and wash geometry separately. |
| Interaction | An independent controller accepts group and leaf identities and user events. It emits the active view, manual selection, displayed filter, panel tab, playback and camera state. The panel and scene consume the same state and emit intents. |
| Route | Each route provides the pinned tree, observations, initial selection, existing Full wheel content and its allowed return action. Only the editable route can request a current-infusion change. |

#### Live data

Read [`groups(draft, selected, language)`](../../../../frontend/models/groups.ts) with all selected leaves from the pinned tree. This already resolves assignments and attaches `draft.intensities?.[number]`. Extract stable IDs from each row’s items and join measurements from the same key in `draft.brewing`. Use `visibleGroups` only for the existing tray, since it can insert a temporary empty working group. Preserve that number as a separate empty selection if the user enters the profile there.

Tracked groups use actual numbers 1–20. With tracking off use only session key 0 and expose an unnumbered group. Never merge hidden numbered strengths into it. Key each occurrence by group identity plus leaf ID. Keep the unnumbered session distinct from the All filter and slider reset. The [draft loader](../../../../frontend/models/drafts.ts) accepts schemas 1–3. Existing `setIntensity`, `toggle` and `withPicks` own score changes and pruning. Recompute from the committed draft after edits and assignment changes. Do not copy score maps into separate editable profile state.

Use [`submission`](../../../../frontend/components/Metadata.tsx) only as a parity check in tests. It prepares a save, validates assignments and omits absent strengths. During a pending save respect the existing lock and frozen request. Never rewrite a pending body to add defaults or recompute assignments.

#### Saved and public data

Use [`projectReview`](../../../../frontend/models/review.ts) once per result and locale. Pass the complete `model.groups` with `picks`, `intensities` and formatted `fields` to the adapter. Use `model.choices` for identity, label and colour. A choice can occur at several strengths, so the shared choice index cannot supply a score. Keep `selectReview` for Full wheel highlights. Its filtered rows would remove the context needed for a trace. Normalize the internal untracked number 0 to a session without a label. A null historical tree retains the existing retry and details.

#### Read and display values

Resolve `recorded = group.intensities?.[id]` only for selected outer IDs. Compute `displayLevel = recorded ?? 4` only for plotting. Use [`intensityLabel(t, recorded)`](../../../../frontend/i18n/intensity.ts) and the existing strength phrases for explicit values in hints and accessible descriptions. Supply the original recorded value to the chip presenter. For an unset occurrence localize “Intensity unset, shown at 4 of 5” in inspection text and keep its badge plain. Permanent leader labels show only the aroma name. Inner rings never acquire an intensity.

| Lemon observation | Stored intensity | Display level | Radius as a fraction of maximum |
| --- | --- | --- | --- |
| Picked at 1 | 1 | 1 | 0.20 |
| Picked at 2 | 2 | 2 | 0.40 |
| Picked at 3 | 3 | 3 | 0.60 |
| Picked at 4 | 4 | 4 | 0.80 |
| Picked at 5 | 5 | 5 | 1.00 |
| Picked normally, cleared or legacy | absent | 4 | 0.80 |
| Unpicked | absent | no point | none |

Use the existing `AromaIntensity` stories in Live tasting and Review, and `SharedIntensity` in Review, as the first cross-route fixture. Lemon moves from level 4 to 2, Rose is 3, Jasmine is 5 and Light honey has no value. Lemon in the first infusion and Light honey in the second both plot at 80% of the maximum radius. Only the former has a recorded 4. In `Selections / Session Strength`, Lemon uses the session score 3 even with a hidden score 5 in infusion 1. Add a level 1 case and reset a value to cover the full range. Assert unchanged source objects, persisted groups and pending bodies after inspection.

### Build one geometric model

Use `layout(tree).outer` from the actual pinned version. Let `N` be its length, `j` the zero-based slot and `n` the actual positive infusion number. Use clockwise angles from the top. In the reference scene the outer wheel spans 674 model units. Reserve the inner plot’s safe radius `R` for the strongest point, with clearance for the dot and focus halo inside the family band. Apply the same scale to every group. A per-infusion fit would make a weak isolated aroma look dominant.

- `angle = 2π(j + 0.5) / N`. With no outer slots, render the empty or recovery state.
- `r = R × (recordedIntensity ?? 4) / 5`. Level 4 leaves one complete radial step for 5. The common scale survives filtering. A camera fit scales the entire scene together.
- `h(n) = 55 + (n − 1) × min(85, 425 / max(1, lastNumber − 1))`. Compute lastNumber from the entire recorded sequence, including inner-only groups. Preserve skipped numbers as gaps. An untracked set has a single base plane at 55 without a number.
- `(x, y, z) = (r sin(angle), h, −r cos(angle))`. Taste profile looks straight down the vertical axis. A single orthographic camera transforms the ground disk, drawing, labels and hit targets. Screen-space distances in a tilted view can foreshorten. Test equality in the infusion plane.

### Preserve one valley per gap

Sort by outer slot and close clockwise. Keep measured endpoints exact, including the last-to-first seam. Construct in local coordinates before projection. The following preserves the chosen Shallow folds and avoids spline overshoot.

1. For a gap `d` in degrees let `m` be the smaller endpoint radius, `u = clamp(|180 − d| / 45, 0, 1)`, `a = u²(3 − 2u)`, `b = 0.57a`. Use `mix(x,y,t) = x + (y − x)t`.
2. Below 180°, let `s = sin(d/2)`, `c = cos(d/2)` in degrees, `k = 0.49s`. The bisector depth is `mix(m(c + 0.75ks), q + min(8.5, 0.114(m − q)), b)` where `q = m / (1 + (d/30)²)`. Blend depth once. Blending two complete curves produced the unwanted double indentation.
3. For equal peaks use two cubic Bézier halves. Place the outer handles along the circle tangents with length `m × mix(k/2, s(0.31 − 0.12s²), a)`. The bisector handles are opposite and tangent, each of length `m × mix(0.5s − 0.25kc, s(0.33 + 0.05s²), a)`. For unequal peaks use monotone polar interpolation on each half with the same valley and exact endpoints. A cubic ease `t²(3 − 2t)` in radius with linear angle gives zero radial slope at each join, even for adjacent levels 1 and 5.
4. For `d ≥ 180°`, follow the missing side around the centre. For normalized progress `p` through the entire gap use `t = (1 − cos(2πp))/2` and the nearer angular endpoint radius `rₑ`. Let `F(f,w) = mf + (rₑ − mf)(1 − t)/(1 − t + (d/w)²t)`. The rounded return is `mix(F(0.105 + 0.2625 exp((180 − d)/37),99), F(0.075,68), b)`. A single point uses 360°. No centre dot is recorded or hit-tested.
5. Sample adaptively with exact slot and bisector samples. Use the actual path for fill clipping, with angular correspondence when interpolating between adjacent planes. Keep folded paper faces coloured and taper one-sided washes before the next outline. Skip missing or empty planes. Use measured points alone for inspection. Cache local geometry by wheel and observations.

Check the reference’s third infusion from Light honey to Osmanthus at 135°, sixth-infusion return between Dark honey and Moss, seam, duplicates across layers, adjacent sectors, one or two points, antipodes, unequal extremes and every level pair. Sample for one minimum, no false maxima, no inward double turn, positive clearance and matching endpoints. Check plan agreement against the orthographic top view before rasterization.

### Compose the shared workspace before integrating routes

Use `frontend/design-system/` for the controlled tab group and shared control compositions. Build on Button, IconButton, Checkbox, Select, Text, ScrollPanel, ScrollTray, ScrollToolbar and the current theme. Keep new visual states, focus treatment and compact spacing in shared modules with public exports, component documentation and typed stories. Reuse existing intensity chips and hint translations. Keep scene layout, camera movement, domain selection and data in the feature. Retain all version colours. Run the token generator and update Foundations only if token definitions change.

Use one tasting view controller in the workspace shell. A scoped header slot connects the private Layout/Header and the language-only PublicReview header to the same tabs. Scope state by draft or result identity, including a public token change. Clearing or replacing a result cancels playback, animations, pointer capture and pending data references. A route-specific controller avoids introducing a global store or leaking draft state into public review.

- **Full wheel.** Preserve the real AromaCircle, SelectionTray, ReviewRow, ReadingLine, owner and guest affordances, native badge removal, tracking, assignments and pending safeguards. Keep the 48 px header, 270 px scrolls and 840 px fitted wheel at 1440 × 900. On a 390 × 844 phone retain the 358 px fitted wheel with Details collapsed. Wrap tabs below header actions if needed, drawing space from the scroll region first. Maintain narrow and short-screen behavior, including the 320 × 568 case. No camera actions here.
- **Projections.** Collapse Details, expand the illustration into that space and widen the tracing scroll on the right. Follow the reference width of roughly a quarter of the desktop viewport, between 336 and 434 CSS pixels, with a tighter tablet layout. Keep the control strip under the scene. In narrow portrait put the scroll below the scene. In landscape put it beside the scene. Keep headers, controls and focused items reachable while the table body scrolls in both axes. Preserve the sticky name column and infusion headings. Keep application scrolling inside the active regions.
- **Information hierarchy.** Use the actual tea name or localized selection prompt, available context and tea facts. Show the trace selector and its matching numbers, Table / Infusions, All and Play or Pause, then the active content and compact summary. Table rows are localized outer leaves with stable ID tie-breaks. Cells show coloured marks for occurrences. Infusions rows show the actual number, colour samples, available readings and all picked names. Omit missing readings. Untracked data use one unnamed session column and summary, with sequence controls absent. Empty groups never invent recorded choices.
### Carry the current wheel into the projection

Use the production [AromaCircle](../../../../frontend/components/degustation/aroma-circle/AromaCircle.tsx) and its pinned layout as the source for both transition endpoints. Transform the rim, masked paper and marks through the same coordinate system. Scope any dimming to projections. Keep the complete outer count, fitted lengths, Source Sans 3, choice weights, 22-unit reference outer text and 28-unit family captions. Preserve the current size calculation for denser versions. Recede inner choices and subgroup detail, retaining the slim family band.

- **Two independent radii.** In the 2120-unit wheel the dashed ring is at 965, normal edge at 980 and selected outer tip at 995. Reuse the continuous sector path for fill, highlight and perimeter. Only selection extends a tip. Level 1, level 5 and unset picks all extend equally. Hover or keyboard focus alone never extends an unselected sector. Intensity moves only the profile point inside the family band.
- **Colour and emphasis.** Keep the wheel’s original palette, base fill opacity and emphasis layers. Apply full emphasis to matching projected sectors and approximately 18% to quiet fills, keeping letters legible. Use one selection mask for both the rim and panel. A filter may change the extended IDs. Navigation and scoring must never shift a sector’s angle or adjacent labels.
- **Paper.** Use the [existing Deep grain](../../../../frontend/design-system/paper/README.md#deep-grain) and the wheel’s current masks. Keep the outer mask bounded by the ordinary edge. Retire the pink semicircle mask with the character band and clip the remaining grain to the visible coloured bands as the centre opens. Keep it off the measured points, clear centre, fold faces and wash. The texture must never intercept input. Include a missing-tile test.

### Keep exploration separate from recording

Use a typed controller with explicit states for All, one infusion, an aroma across groups or one cell. The projection table is a read-only inspector. The assignment dialog remains the only matrix that edits assignments. Implement transitions once so 2D and 3D cannot disagree.

| Event | Visible behavior and effect on return |
| --- | --- |
| Open from Full wheel | Use the live current number or review filter. A current number with no picks shows empty guidance without inventing a table group. |
| Select number, level or infusion row | Stop playback, clear the trace, align all number controls and reveal the row or column. Repeating the number selects All. |
| Select aroma or point | Trace the ID across all recorded occurrences. Repeat to clear. A populated cell narrows to the exact pair. |
| All or Play | Clear trace. Play starts with the first recorded group, steps every 1.75 s and ends at All. Pause holds position. Skip gaps. Do not start playback automatically. |
| Change projection, locale, layout or camera | Retain filter and panel tab. Keep names and numbers independently enabled by default in 3D and retain their settings through view changes. |
| Return to Full wheel | Stop playback, dismiss transient hints and remove tracing controls. Live returns to the last explicit number or original editing number. A different manual number uses the existing current-infusion action once. All, trace and playback alone never set a live number. Review uses its selected number or All. Reveal the corresponding group after the width and wrapping settle. |
| Save failure, conflict or unavailable data | Preserve existing recovery and pending locks. Reveal recoverable form errors in Full wheel. On a missing pinned tree retain the existing retry and details. Remove all public content if access is revoked. |

Keep the current editable wheel’s 350 ms hold, slide, number shortcuts and badge removal. [IntensitySlider](../../../../frontend/design-system/IntensitySlider.tsx) starts an unrated slider tentatively at 4. That preview is independent of the plot fallback. Moving the slider without confirming must leave the last committed point unchanged. Committing 4 can add a badge without moving the point. Clearing with 0 removes the recorded value but retains the pick. Removing its chip removes the point.

The [intensity hook](../../../../frontend/components/degustation/aroma-circle/useIntensity.tsx) owns a portal, hold timer and pointer capture. Key the editable circle by draft, group, pending status and editing mode. On departure, unmount the editable instance and render the same pinned SVG read-only for the transition. This clears a held or open editor even on keyboard navigation. Leave the parent draft and form mounted. Omit both `intensity` and `onPick` during projection, on review and while locked. Guard against stale releases and focus reaching hidden controls. Focus the selected tab.

Retain the existing guarded `Drafts.edit` path. On return apply only a changed manual number for the same editable tracked draft, with the current pending and ownership checks. Preserve the current draft on failure or replacement. Never write on tab changes alone. The review callback updates local filter state only. The owner’s existing actions remain available through Full wheel. Public viewers consume only the allowlisted result and retain its revalidation behavior.

### Render the transition and preserve interaction

Use the prototype’s SVG disk and Canvas 2D drawing approach with one orthographic transform. The external study uses Three.js only for matrix and vector arithmetic. Production currently lacks that dependency. Prefer a small tested projection using the same rotations and existing SVG utilities, avoiding a WebGL requirement and an extra runtime dependency. Keep the drawing module local and available to a loaded offline draft. Render on state change or animation frames only. Cache local geometry, scale the backing canvas for pixel density, and clean up observers, timers and listeners on exit. Provide a localized fallback, the table and an operable route back to Full wheel on drawing failure.

Use one interruptible timeline. From the fitted wheel, fade inner rings, move dots along their spokes and reveal the outline over about 960 ms. Then spread the planes vertically while tilting the disk and revealing the wash over about 1450 ms. Reverse from the displayed position. A direct jump uses both segments. Use smooth easing with zero velocity at rest. Respect reduced motion on first render and during a transition. Keep the same final state and skip movement when requested.

Lay out leader lines and level buttons in screen space after camera projection. Measure labels once fonts load and again on locale or viewport changes. Group repeated names by ID, avoid overlaps and keep overflow accessible through the panel. Keep numbers off the permanent name labels. Use nearest eligible point hit tests in CSS pixels, including 22 px in plan, 20 px in 3D and 24 px for touch. Prioritize a focused occurrence on ties. For coincident points expose every matching occurrence in the hint or panel. Capture a drag, distinguish it from a tap at the study’s 6 px threshold and cancel cleanly. Support orbit by arrows, zoom by buttons or plus/minus and reset by button or Home while the scene has focus. Preserve native browser zoom shortcuts.

### Parallel implementation and verification

Follow the [dependency table](tasks.md#parallel-work). Keep one change and one set of acceptance criteria. The repository’s Parallel Apply scheduler assigns work by change. The groups below are independent units within this change for developers coordinating on the same contract.

- **Publish the interfaces once.** The contract owner defines read-only inputs, stable group and leaf keys, points, controller events and the scene and panel props. Include the route return action and empty, pending and unavailable cases. Publish a small deterministic fixture builder and compile consumers against these types. Use one owner for any later interface revision. Keep the design system independent of profile models by accepting controlled values, localized labels and callbacks.
- **Work against fixtures.** Geometry, the controller and both adapters can each validate their own outputs without importing a route. The trace panel can consume a sample view state while the scene is being drawn. The shell can check header placement and slot sizing with stand-ins after shared controls are ready. Replace stand-ins with the real children before route work.
- **Separate writes.** Only the controls owner changes the shared barrel, visual tokens or translation dictionaries. The shell owner controls header placement, the workspace and common layout. The renderer owner controls the projection surface and any unavoidable shared wheel edits. Live and review integrations own different route files, stories and browser tests. Public and owner review share Result and stay under the same owner.
- **Join and verify.** Each group supplies its focused tests and story coverage with its changes. Confirm expected outputs at each handoff. Run combined catalog, visual comparisons, build and browser journeys after both routes integrate. Use isolated output directories, ports and test data for concurrent runs, or serialize runs sharing these resources. A single integration owner reviews any baseline differences and updates the catalog guide, task checkboxes and research preservation record.

Keep the permanent examples in `Pages/Live tasting`, `Pages/Selections` and `Pages/Review`. Check the existing `DeepGrain`, `AdjacentSelections`, `FilterAndReset`, `AromaIntensity`, `SharedIntensity`, `MixedStrengths` and `SessionStrength` stories alongside the new views. Use Spring Mist for the six approved screen states. Add permanent examples for sparse and empty profiles, twenty groups, missing numbers, all levels, unset versus explicit 4, tracking off, narrow screens, public and missing data. Compare English and Ukrainian results with both the approved composition and merged artwork. Follow the [verification guide](../../../../frontend/verification/README.md) for all board differences and integrated browser checks. Inspect the panel after the final animation frame, including a return from infusion 6.

## Risks / Trade-offs

- **Default 4 can look like a recorded 4** → identical geometry is intentional. Keep distinct recorded-value hints, accessible cell names and plain unrated badges.
- **A crowded plan hides coincident dots** → retain exact positions. Provide the table, selectable levels, zoom and a single-infusion view. Avoid jitter.
- **Thin folds at unequal levels can self-intersect** → enforce monotone halves and verify seam and extreme cases numerically before drawing.
- **Public or offline state could pull in private providers** → pass immutable data down, exercise the public route with private requests blocked and test offline tab changes on an already loaded draft.
- **Older screenshots can hide regressions** → treat the merged wordmark, grain, continuous tips, slider and badge hints as the Full wheel reference. Use the approved captures for the selected layout and motion. Reuse existing infusion translation keys and verify new intensity descriptions in both locales.

## Migration Plan

1. Use the merged intensity-aware application as the baseline. Verify existing fixtures including records with no scores. No schema, API or deployment prerequisite remains.
2. Integrate both workspaces after shared component, model and fixture checks. Verify saved parity, guest access, active drafts and public revalidation and confirm the retained studies remain separate from the application catalog.
3. Roll back by restoring the single Full wheel shell and removing the projection entry points. All picks and optional intensities remain usable by the original intensity-aware screens.
