# Design

## Context

See [the proposal](proposal.md) for motivation. The wheel already resolves each pinned leaf to a stable ID. A local draft indexes assignments by that ID. A saved tasting groups IDs by observation, and each `Pick` is unique within its group. One ID can appear in several groups. The current review model shares translated labels and colors across them.

The Ukrainian locale and approved prototype currently use «Пролив» where the existing `frontend-compatibility` specification calls for «настій». Keep the infusion label supplied by the existing translation key. The new intensity strings introduce no separate infusion terminology. Resolving this existing discrepancy across the product is outside this change.

### Approved Storybook reference

The user selected **S2, revision 6** of `Pages/Prototypes/Aroma intensity`, export `Compact`, ID `pages-prototypes-aroma-intensity--compact`. The references below capture that revision with infusion 2 active. Lemon has different strengths across the two infusions, Jasmine has 5 and Light honey has no value.

| State | Phone 390 × 844 | Desktop 1440 × 900 |
| --- | --- | --- |
| English, slider on Lemon | [Phone](references/s2-r6-390-en.png) | [Desktop](references/s2-r6-1440-en.png) |
| Ukrainian, slider on Lemon | [Phone](references/s2-r6-390-ua.png) | [Desktop](references/s2-r6-1440-ua.png) |

Storybook opens the slider on Lemon for inspection. In the application the [closed view](references/s2-r6-closed-390-ua.png) is the default. The [Ukrainian read-only preview](references/s2-r6-result-390-ua.png) illustrates the chips in both groups. Its dialog simulates a saved result for Storybook. Keep the existing save redirect and put these chips in the existing owner and public result rows.

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, branch `main`, HEAD `acc7a8739599af1f1b466329276e1d86b295d82f`. The temporary story `frontend/stories/AromaIntensityPrototype.stories.tsx` is local to this checkout and outside that commit. Its Git blob ID is `fe335ab7c79b4b34ea4f5c2ae273b90f35bb974a`. All exclusive helpers and state are inline. Preserve shared `frontend/stories/LiveFixture.tsx` and `frontend/stories/springMist.ts`. Keep the story through comparison and verification. Only the integration owner removes it in the final Apply task.

## Goals / Non-Goals

- **Goals.** Keep one activation sufficient to pick, make a single held gesture sufficient to pick with strength, and preserve the exact value through draft recovery, save and review.
- **Non-goals.** No inferred strengths, edits to saved observations, changes to tea ratings, new wheel geometry, catalog migration, history aggregation or new result screen.

## Decisions

### Share the chip and slider before connecting screens

Extend `FlavorChip` in `frontend/design-system/` for live and review variants with an optional typed intensity and localized description. Reuse `RemovableChip` for the live face. Each rated chip gets a noninteractive upper-right circle, 18 px across, with bold 12 px tabular text. Use `--tt-color-tint` for the soft fill, `--tt-color-green` for text, `--tt-color-line` for a 1 px inset outline and `--tt-color-panel` for a 1 px halo. Preserve the wheel color and 26 px face.

Allow 6 px on the right of a rated chip. Only a list with markers needs 12 px top clearance and 16 px row gaps. Plain lists retain 6 px gaps. Use shared styles for both lists, with wrapping, visible focus and separate touch targets. Place the digit outside the removal button and guard against touch retargeting at its coordinates. Announce intensity once in the localized removal name or read-only text. A second button would compete with removal and introduce another tab stop.

Compose a controlled `IntensitySlider` from the shared `Surface`, `Input` with `type="range"` and `Text`. Style the track and thumb inside the design system. Accept the localized accessible aroma name, labels, committed value, transient preview and `onChange(value | undefined)`. A single native range provides one focus stop, ordered values and standard keyboard navigation. Provide a visible focus ring, localized `aria-valuetext` and a touch area at least 44 px high.

The compact panel uses a horizontal rail with six positions, endpoint labels 0 and 5, a 24 px green thumb containing the current digit and one caption underneath. Keep the aroma name in the accessible label only. Omit a visible header. The caption describes the aroma's role in the infusion. Keep the panel size stable across values. Each position below links to the approved rendering.

| Position | Ukrainian | English |
| --- | --- | --- |
| [0](references/s2-r6-level-0-ua.png) | Не вказано | Not set |
| [1](references/s2-r6-level-1-ua.png) | Ледь відчутний | Barely perceptible |
| [2](references/s2-r6-level-2-ua.png) | Легкий відтінок | Subtle hint |
| [3](references/s2-r6-level-3-ua.png) | Виразна нота | Distinct note |
| [4](references/s2-r6-level-4-ua.png) | Провідна нота | Leading note |
| [5](references/s2-r6-level-5-ua.png) | Домінує в настої | Dominates the infusion |

Position 0 maps to absence immediately at the control boundary. The five positive positions are the only persistable strengths. Use the same locale keys for chip descriptions and the slider. Keep the approved light green chip marker distinct from the dark green thumb.

The taster clarified during Apply that 4 is only the starting thumb position for an unrated aroma. Only explicit confirmation records a strength. Keep ordinary additions, unconfirmed holds, legacy values and cleared chips unrated. This clarification supersedes the prototype's initial thumb position for an unset value.

### Keep the wheel fitted and the gesture local

Use the fitted layout in [aroma-tasting-layout](specs/aroma-tasting-layout/spec.md). Keep the 840 px desktop wheel and 358 px phone wheel at the reference sizes. Preserve independent scrolling and phone group expansion. Add the short hint “Утримуйте аромат на колі, щоб задати інтенсивність.” or “Hold an aroma on the wheel to set its intensity.” to editable Selections.

Pass an optional intensity handler into `AromaCircle` only for editable tastings. Use `layout(tree).outer` and the hit-tested outer sector at pointer down. Capture the leaf ID, draft, tracking mode and current number. Keep ordinary activation on the existing toggle path without waiting for the timer.

1. Arm a primary press for 350 ms. Cancel the timer on departure or movement beyond 10 px. Preserve native pinch zoom.
2. On hold, capture the pointer and suppress the context menu and ensuing synthetic click. Float the slider near the press, approximately 286 × 84 px, preferably above, flipping below and clamping with an 8 px viewport inset. This avoids moving the wheel under the finger.
3. Convert the pointer's horizontal position on the rail into the nearest integer from 0 to 5. Show the tentative digit and caption immediately. Releasing on the track commits once for the original leaf. Releasing in place within 16 px leaves the slider open for a tap or drag. Selecting the same strength is idempotent. Only 0 clears it. Choosing 0 on an unselected aroma does nothing.
4. Discard tentative state on drag away, outside press, Escape, cancellation, resize, unmount or context change. Clean up capture and timers. Keep focus usable and announce committed changes. Unmodified, non-repeating keys 0–5 on focused outer leaves use the same edit. Within the slider, arrows step, Home and End reach the limits and Enter or Space commits.

### Store sparse values alongside assignments

Export the type `Intensity = 1 | 2 | 3 | 4 | 5` from `frontend/design-system/contracts.ts` for type-only use in the draft and review models. Use an optional `Draft.intensities` indexed by group then leaf ID. The group key 0 represents the session and is independent of the slider reset position. Keys 1–20 represent infusions. Keeping `picks` authoritative preserves the distinction between an unassigned pick and an absent pick. A single value on the leaf would conflate repeated aromas.

Apply selection and strength together through the queued `Drafts.edit` operation with the current draft and group guards. Use the existing revision check, storage failure recovery and pending lock. Derive chips from the draft. Keep only the transient preview in the control. Validate maps against the pinned wheel and assignments. Mode switches retain hidden values. Assignment confirmation prunes discarded IDs and leaves new numbers unrated. Follow [removal and assignment rules](specs/infusion-selection/spec.md) for hidden session values.

### Keep the wire contract additive

Add an optional `intensities` map to each submitted or returned observation. For example, a group containing one rated and one plain pick can use

```json
{
  "number": 2,
  "picks": ["3f107650-6bfd-458e-a045-ab37dd2e1de9", "8ff9d9f6-123a-41ad-8518-08fa290a9190"],
  "intensities": {"3f107650-6bfd-458e-a045-ab37dd2e1de9": 2}
}
```

`Metadata.submission` projects only visible groups. Omit cleared entries, empty maps and the untracked group number. A zero in a submitted intensity map is invalid. Keep pending request bodies intact and correction payloads limited to existing metadata. Replacing the ID array with objects would break older clients and retries.

In `backend/tea/tastings.py` extend `Observation` and validate each map in `Submission` before creating any rows. Use strict integer validation, normalize UUID keys, reject aliases that collide and require membership in that group's picks. Walk the pinned `WheelVersion.root` with the same category ancestry rule as `layout`. Exclude all leaves below a taste or character ring. Earlier wheels without ring annotations keep their outer leaves.

Store the nullable value on `Pick` with a database range check. Extract it during atomic bulk creation. Retain the original request fingerprint and receipt handling. `GroupData` emits populated maps from prefetched picks for both owner and public reads. Keep `Parameters` strict for corrections.

### Project values per saved group

Extend `Result.Group` and preserve each map in `projectReview`. Resolve a chip's value by its group and ID after localized sorting. Keep the shared choices index for labels, colors and highlighting. `selectReview` and the single selectable `ReviewRow` retain their behavior. A timeline card has one chip per distinct ID and therefore no unique strength to display.

### Verify interfaces before integration

Use the example above and a second group with the same aroma at 4 in independent API, draft and review tests. Check strict validation, omitted values and exact retries. Verify the shared component contract with typed, deterministic production stories in `Molecules` and the applicable control stories before integrating screens. Cover `Selections`, `LiveTasting` and `Review` permanently in both locales. Compare against the live winner and these references, including 320 × 568 overflow, focus, touch, empty, long, pending and error states. Follow `frontend/verification/README.md` for visual review.

Exploration verified the selected prototype in Chromium in English and Ukrainian at 1440 × 900, 390 × 844 and 320 × 568, including simulated touch and keyboard interaction. The full design check passed with 64 unit tests, 163 Storybook checks and 19 visual boards. An isolated run of board 16 showed the same seven one-channel pixel differences with and without the prototype. Preserve and inspect any recurrence. These checks cover only the in-memory prototype.

## Risks / Trade-offs

- Narrow sectors and adjacent removal targets → hit-test original coordinates and exercise real pointer sequences, including cancellation and the next ordinary tap.
- Older clients could discard unknown strengths on save → write local schema 3 and let older readers use their existing unsupported-store protection. Test upgrade and recovery without rewriting pending payloads.
- Different wheel versions or locales could move a value → verify historical and current catalogs against stable IDs and original group numbers.

## Migration Plan

1. Add the nullable column and check after `0007_sharelink`. Existing rows remain null. Deploy the compatible API and verify old and new submissions before releasing the client.
2. Read local schemas 1 and 2 through the existing assignment upgrade with missing strengths unset. Write schema 3 on the next successful draft write. Preserve owner slots, revisions and pending payloads.
3. For rollback, disable new intensity entry first while retaining schema 3 reading, submission and API support for pending drafts. Preserve the column and saved values. Defer any incompatible downgrade until enhanced drafts are resolved and data can be retained.
