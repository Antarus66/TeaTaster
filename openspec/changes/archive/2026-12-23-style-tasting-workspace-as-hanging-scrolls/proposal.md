# Proposal

## Why

The plain background and rounded panels make the tasting workspace feel disconnected from the printed aroma wheel. Subtle paper fibers and paired hanging scrolls give the tasting notes and infusion records a place alongside the wheel without competing with its fine lettering.

## What Changes

- Adopt the user's selection of **B · Hanging scrolls, revision 1** (`pages-prototypes-paper--b`). Keep the [approved desktop and phone references](design.md#approved-reference) with this change.
- Give the live tasting header and workspace a continuous, lightly textured warm paper surface. Frame Tasting details and Infusions and selections with separate horizontal rollers, muted green woven bands, centered serif titles and leaf dividers.
- Keep the form readable with lightly filled fields, and center each infusion's heading and wrapping chips between fine rules. Retain the current label and celadon emphasis. Let faint ink landscapes fill spare space and disappear as content grows.
- On phones, use slim green edges on the summary and active paper surface. Keep the existing wheel size, shortcuts, expandable Details, scrolling and Save area.
- Compare permanent production Storybook stories against the approved views in English and Ukrainian. Verify interaction, accessibility and visual references before retiring the temporary story.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `aroma-tasting-layout` — Replace the plain background requirement in Tasting workspace regions with the paper surface and responsive scroll treatment. Preserve the existing viewport, wheel and interaction requirements.

## Impact

Start with opt-in surfaces and composition variants in `frontend/design-system/`, then use them in the guest and signed-in live workspace at `/new-degustation`. Update the affected stories, browser checks and reviewed visual references. Keep the default theme, landing page, saved and shared reviews, other routes and overlays unchanged. No wheel data, chip actions, API, storage or dependency changes.
