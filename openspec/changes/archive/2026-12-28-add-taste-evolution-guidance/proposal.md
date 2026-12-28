# Proposal

## Why

A single layer in Taste evolution 3D leaves tasters guessing how to compare infusions. The untracked profile also floats above the wheel, making it look like a later infusion.

## What Changes

- Adopt the approved ground-level revision of A, `pages-prototypes-infusion-hint--a-caption`, with a centered text caption above the live 3D wheel.
- Show “Track infusions to see taste evolution in 3D.” when tracking is off and “Add a second infusion to see taste evolution in 3D.” with one recorded infusion.
- Place the unnumbered profile and tracked infusion 1 on the same wheel plane at height zero. Keep the untracked profile unnumbered.
- Hide guidance once two infusions are recorded. Preserve the heights of later infusions, including gaps and filtered views.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tasting-profiles` — wheel-plane alignment and contextual guidance in live Taste evolution 3D.

## Impact

The tasting feature owns the live context. Scope the shared geometry adjustment to live tastings because ProfileWorkspace and ProfileScene also render owner and public reviews, which stay unchanged. Reuse shared Text, theme tokens and locale catalogs. Preserve API, storage, aroma angles, intensity radii and interaction contracts.

**Parallel implementation.** Build and test the shared geometry and caption first. Permanent live stories and gateway tests can then proceed independently against the approved captures and visible text. Coordinate any concurrent geometry, ProfileScene or locale edits before integration.
