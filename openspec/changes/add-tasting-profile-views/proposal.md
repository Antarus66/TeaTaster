# Proposal

## Why

A taster can see which aromas were present but has to compare several lists to see when a note emerged, strengthened or faded. The same geometry during tasting and review makes a tea’s progression visible while keeping the familiar wheel available for recording it.

## What Changes

- Adopt **Tea Profiles B, revision `b2ebb92b16d6`** from [the approved Storybook study](http://127.0.0.1:6064/?path=/story/pages-prototypes-tea-profiles--b) (`pages-prototypes-tea-profiles--b`). [The design](design.md#approved-reference) preserves the chosen live and review screens. Use Mist Study with Shallow folds, permanent colour and wash, and one tea at a time.
- Offer **Full wheel**, **Taste profile** and **3D** at the top of a current tasting and a saved review, including the read-only shared result. Open on Full wheel with the existing Details and Selections scrolls. Keep removable live badges and selectable read-only review groups.
- Open the wider **Table / Infusions** scroll only in the two projections. Trace an aroma, select an occurrence or infusion, show All, or play the progression. Carry the focus between projections. Return to the ordinary wheel with the corresponding group visible.
- Animate the full wheel into an orthographic plan and lift the same contours into a rotatable tower. Keep all original outer sectors, lettering and selected colours. Dim unused sectors. Start with names and infusion numbers visible in 3D.
- Use the wheel angle for aroma identity, height for infusion number and a common linear radius for intensity 1–5. **A selected aroma with no recorded intensity plots at level 4.** Only explicit scores appear on badges or enter storage. An absent pick contributes no point.
- Keep this a viewing feature. Preserve existing intensity entry, save, recovery, ownership, sharing and historical wheel behavior. No comparisons between teas, style picker, new scoring control, inferred observations or brewing-driven geometry.

## Capabilities

### New Capabilities

- `tasting-profiles` — shared geometry, five-level plotting, projections, tracing, transitions and accessible inspection of one tasting.

### Modified Capabilities

- `aroma-tasting-layout` — retain the fitted editable wheel and its selection tray as the initial view, with separate projection controls.
- `tasting-wheel` — extend saved review with the same views, pinned wheel and synchronized read-only selection.
- `tasting-sharing` — provide equivalent viewing controls within the existing public result boundary.
- `frontend-compatibility` — distinguish fixed wheel presentation from projection camera controls.
- `atomic-components` — provide controlled accessible tab groups and shared projection controls.

## Impact

Frontend only. Reuse the versioned wheel, shared theme and presentation controls. Add permanent bilingual Storybook coverage, geometry checks, browser journeys and visual verification. Use one client-side renderer with local assets. No new endpoint, migration, persisted view state or change to the observation format.

**Parallel implementation.** No outstanding change prerequisite. The merged intensity contract from `add-optional-aroma-intensity` and the selected-sector behavior from `extend-selected-wheel-segments` are already present at `8c0497b`. Consume the existing sparse group maps, slider, badge and wheel paths. No further storage or intensity work is required to start.

Start the model contract and shared controls together. Once the contract is agreed, geometry, interaction state, live data and review data can proceed independently. The renderer and trace panel meet in one workspace shell. Live and review integrations then have separate owners. The [task dependency table](tasks.md#parallel-work) specifies the handoffs. This is one change with parallel tasks, so a change-level scheduler will still see one change.

This change owns the new profile modules under `frontend/models/profile/` and `frontend/components/profile/`, their controls, stories and route integration. Give one owner each to the design-system exports and locales, shared header and workspace, and final verification records. Keep any follow-up wheel renderer edits coordinated with the wheel owner. Compare Full wheel against the merged paper, selected sectors and bold wordmark, and the projections against the [chosen study](design.md#approved-reference).
