# Proposal

## Why

A taster can record Lemon twice but cannot show that it was strong in the first infusion and faint in the next. Capturing that difference should take one gesture while an ordinary tap should still add an aroma immediately.

## What Changes

- Adopt [S2, revision 6](design.md#approved-storybook-reference) in the [live tasting story](http://127.0.0.1:6024/?path=/story/pages-live-tasting--aroma-intensity&globals=locale:ua). Hold an outer aroma on the live wheel and slide to a level in one gesture, or release in place and use the slider. The number sits on the thumb. Below it a short tasting phrase describes the aroma's role in the tea, from “Ледь відчутний” to “Домінує в настої”.
- Use 1–5 for recorded strengths. The leftmost position 0 clears the intensity while retaining the pick. A focused aroma accepts the same digit shortcuts. The compact panel has no visible heading or aroma name.
- Keep short taps, clicks, Enter and Space as immediate toggles. An unrated aroma previews 4 only when the slider opens. Save a strength only after an explicit selection. The tea rating and the inner rings retain their existing behavior.
- Show a single dark green digit in a pale green circle at the upper right of a rated chip. Unrated chips stay plain. Show the same indicator on read-only chips in private and shared results.
- Retain each optional value in the local draft and saved observation, independently per infusion or once per aroma with tracking off. Continue accepting existing drafts, pending requests and records.
- Build shared controls and bilingual permanent Storybook examples first. Compare the integrated screens with the chosen revision and verify the full save and review journey before retiring the prototype.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `atomic-components` — shared stepped slider, corner indicator, accessible names and spacing.
- `aroma-tasting-layout` — optional hold, slide and keyboard entry on the fitted live wheel.
- `infusion-selection` — independent values when adding, reassigning, hiding and removing picks.
- `tasting-drafts` — recover optional values through offline edits, guest handoff and retries.
- `tasting-storage` — validate and save immutable intensity with the matching observation.
- `tasting-wheel` — display individual values in saved results without changing wheel filters.
- `tasting-sharing` — include the same read-only values in the existing public result.

## Impact

Extend the existing observation group contract with an optional `intensities` map alongside the unchanged `picks` list. Add a nullable field on `Pick`. Keep historical wheel data and distinct-choice history cards unchanged. No aggregation, intensity filters, new endpoints or external dependencies.

**Parallel implementation.** No active changes overlap and no prerequisite change is outstanding. This single change owns the migration and serializers in `backend/tea/`, shared controls in `frontend/design-system/`, draft and review models, `Metadata.tsx`, `Result.tsx`, live wheel and tray, translations, stories and checks. Backend persistence and the shared UI can start together using the [group contract](design.md#keep-the-wire-contract-additive). Draft work can start once the shared intensity type is exported. Both screens wait for shared controls, and the live screen also waits for draft operations. The shared UI owner manages both locale files and the component barrel, the live screen owner manages live fixtures, and the integration owner reviews visual references and retires the prototype after combined checks.
