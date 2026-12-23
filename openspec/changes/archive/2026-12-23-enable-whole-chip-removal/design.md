# Design

## Context

The approved reference is Option A, revision 1 (`pages-prototypes-removable-chips--a`, `frontend/stories/RemovableChipsPrototype.stories.tsx`). Today both removable molecules nest an IconButton containing a text × inside a Chip span. The glyph follows the font baseline inside a 20 px desktop box. The tray already supplies occurrence-specific labels. The filter bar currently names only the criterion.

## Goals / Non-Goals

Preserve the public component props, controlled callbacks, wheel paint and read-only variants. Keep selection state, scrolling and focus recovery with their existing owners. No changes to the wheel, filter editor, saved records, general icon buttons or other prototype stories.

## Decisions

1. **One button per removable chip.** Compose a private shared control in the design system from Button, Chip and Icon. Use a non-submit button around the visual Chip with one click handler. A clickable span would require recreating keyboard behavior. Two handlers could dispatch removal twice. Render plain Chip for review and history, including inside selectable rows.
2. **Separate face size from touch size.** Use the chip's existing contrast calculation, semantic tokens and content width. Center a non-shrinking, decorative 14 px X SVG after the text with a 4 px gap. Use 8 px leading and 6 px trailing padding for flavors and 6 px on both sides for filters. Center against the full face when text wraps. A font offset would depend on the platform and line height. Keep the 26 px short face and 6 px desktop gaps. On coarse pointers allocate at least 44 × 44 px per button in normal flow, allowing rows to reflow without overlapping targets.
3. **Apply states to the whole control.** Show a pointer over the full chip, darken the face border to the foreground on hover, use an inset pressed edge and retain a visible focus ring. Keep geometry stable. Hide the SVG from assistive technology and let the button handle all pointer input. Set both title and accessible name from the localized removal label. Native title display varies by device, so the visible cross and accessible name carry the same intent.
4. **Preserve removal identity.** Keep the tray's ID and optional infusion callback, translated action and focus recovery. In HistoryFilters compose the removal label from the displayed criterion and formatted value using the existing removal translation. Continue to remove by criterion key and return focus through the existing filter trigger. The prototype's Restore button is a fixture aid only.

## Risks / Trade-offs

- Changing the root element can break the filter strip's direct-span styling and browser selectors. Give filter buttons nonshrinking single-line layout, reserve focus clearance inside the scroll area and target controls by localized role and name. Keep the visual face identifiable for size and color assertions.
- Wider activation makes accidental taps during scrolling possible. Use native click activation, preserve touch scrolling, and test that swiping through filters leaves the query intact.
- Wrapping and row counts can change in dense trays. Check both locales, repeated choices, narrow screens and long labels against the approved design. Review visual differences before accepting any new reference.

## Migration Plan

Ship shared controls, screen wiring and permanent stories together after the checks in tasks.md. Retire only the removable chip prototype after comparison. Rollback restores the previous component and screen changes with their matching tests and visual references. No data migration is needed.
