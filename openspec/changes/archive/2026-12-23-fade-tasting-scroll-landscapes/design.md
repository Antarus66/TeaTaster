# Design

## Context

The user approved Full width with soft fade, revision 1 (`pages-prototypes-scroll-landscapes--full-width-soft-fade`) before implementation. The [approved desktop capture](evidence/desktop-panels.png) shows both panels at 1440 × 900 in Ukrainian. The temporary story was `frontend/stories/ScrollLandscapesPrototype.stories.tsx`, based on `8c0497b`.

## Goal

Extend the decorative wash across the paper in desktop tasting panels. Keep the existing scenes, controls, responsive layouts and data behavior.

## Decisions

- Reuse `ScrollPanel`, `ScrollForm`, `ScrollTray` and `Landscape`. Inside a desktop scroll, extend the decorated tray to the edges of the paper. Restore the inherited content inset for the rows and draw the divider at that same inset.
- Fade the bottom of the tray landscape to transparent using the shared spacing and ink tokens. Let the existing form wash fade above Save. The desktop review inherits the same tray behavior, and phones omit the landscapes.
- Use Pages / Live tasting / Hanging scrolls (`pages-live-tasting--hanging-scrolls`) for the production comparison. Check the saved review, crowded and empty states through their existing permanent stories and visual boards.

## Trade-offs

The taller decorated tray reveals more of the bottom row in a crowded viewport and gives keyboard focus outlines room at the sides. The artwork still recedes when the tray fills, and the total scrollable content height stays the same when the collapsed artwork is removed.
