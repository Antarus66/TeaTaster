# Design

## Context

AromaCircle uses separate SVG paths for the interactive fill and the emphasis layer. C3 revision 3 demonstrates the approved geometry in the live fixture. The prototype uses a CSS override for preview only.

## Goals / Non-Goals

Match C3 across wheel sizes and selection sources. Keep typography, focus, intensity interactions, infusion logic and saved data unchanged.

## Decisions

1. Reuse shared wheel border, highlight, focus and weight tokens and the stored flavor color. The change needs no new control or theme value.
2. In AromaCircle derive the selected radius as ordinary radius + (ordinary radius − dashed radius). Compute one D3 band per choice and reuse it for both paths. This keeps the visible outline and touch target aligned and avoids a seam from overlapping shapes. Keep the existing angles, inner radius and SVG view box.
3. Use the existing selected state for live and historical rendering. Preserve read-only behavior. Keep the dashed circle at its own radius and retain the current stroke width. SVG units maintain proportional spacing through resize.

## Risks / Trade-offs

- Coordinate edits to AromaCircle with ongoing intensity work. Preserve its event handlers and check tap, long press and keyboard behavior.
- Nearby dividers and neighboring picks can obscure thin outlines. Inspect adjacent picks at phone size and review visual differences against a pre-change run. Six workspace boards differed during Explore. Separate those differences from the intended rim change.
- Use one sequential implementation path through the shared renderer, production stories and verification. Browser test preparation can proceed independently against the geometry contract.

## Approved C3 handoff

Source checkout /Users/Andrii/Code/Pet/tea-taster at acc7a87 with local changes. The sole temporary file is `frontend/stories/WheelBorderPrototype.stories.tsx`. Its LiveFixture dependency is shared. Rejected options have been removed.

[Desktop English, 1440 × 900](evidence/desktop.png) · [Phone Ukrainian, 390 × 844](evidence/phone.png)

The wheel stays fitted in place. The extension scales with the wheel and accepts the same click or tap as the selected sector. Keyboard toggles, chip removal and infusion changes restore ordinary geometry. Hover alone keeps the original radius. Verify both SVG paths use 995 for active outer leaves and 980 otherwise before comparing permanent Live tasting and Review stories to C3. Keep C3 available through that verification.
