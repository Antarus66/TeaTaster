# Design

## Context

See [proposal](proposal.md), [workspace](specs/aroma-tasting-layout/spec.md) and [infusions](specs/infusion-selection/spec.md). LiveWorkspace currently renders Tracking with AromaList. Save hosts the tea picker, MetadataForm and footer. Tracking exposes both manual editing and assignment on enable.

Approved reference from `/Users/Andrii/Code/Pet/tea-taster` at HEAD `19300f3` with local prototype and chip work present. The temporary story is `frontend/stories/TastingDetailsPrototype.stories.tsx`, export C2, ID `pages-prototypes-tasting-details--c-2`, revision 2. Its exclusive helper is `frontend/stories/TastingDetailsPrototypeFixture.tsx`. Keep both until replacement verification. Retain the shared LiveFixture and Spring Mist data.

| Locale | 1440 × 900 | 390 × 844 |
| --- | --- | --- |
| English | [Desktop](screenshots/desktop-en.png) | [Phone](screenshots/phone-en.png) |
| Ukrainian | [Desktop](screenshots/desktop-ua.png) | [Phone](screenshots/phone-ua.png) |

## Goals / Non-Goals

Keep one draft, one active number and one operable set of controls across breakpoints. Preserve existing wheel sizing, guest access, pending locks, persistence, saved review UI and ordinary form defaults. The screenshots establish layout and interaction. Separate changes own typography, decorative surfaces and chip styling.

## Decisions

1. **Shared controls first.** Add opt-in compact density to the design system's input, select, rating and textarea as needed. Compose a labeled tea action row and aligned numeric rows using shared controls. Prefer semantic size tokens over borrowing unrelated inset and header dimensions. Verify default and compact stories, keyboard focus, disabled, invalid and touch states before consumption.
2. **Follow reading order.** Use a composition slot between Notes and brewing in live MetadataForm, passed through Save. Place tracking after a divider there for wide members, beside guest guidance for wide guests and above picks in the existing single control pane otherwise. Keep the stepper independent of brewing field styling and validation. Ensure non-submit controls cannot submit Save. Retain assignment state above responsive branches so rotation cannot discard a staged selection. Avoid the prototype's CSS ordering and duplicated workspace.
3. **Keep one source of truth.** Use the draft's tracking, current number and per-number measurements. The left header, selected wheel leaves and current group change together. Tracking off presents one set and unnumbered brewing. Keep the 1–20 bounds, gaps and empty guidance. Render the localized Selections heading and AromaList on the right. Preserve the 270 px panels and 840 px wheel at the desktop reference.
4. **Remove the manual trigger from rendering.** The preview hides buttons with selectors. Production should omit them and their unused code, including in the phone shortcuts. Keep the existing guarded staging flow for unassigned picks on enable. Confirm applies all staged choices once, while cancellation preserves the draft and returns focus. Correct tracked picks directly via wheel and chips.
5. **Responsive density.** Use 8 px field gaps and 6 px between brewing rows. At wide fine-pointer sizes use 28 px controls, 12 px values, a 48 px resizable notes area and a right-aligned 38% column with tabular figures and a bottom rule. Keep labels and units visible. Use outlined fields and at least 44 px independent targets on touch. Preserve the switchable layout at widths up to 1120 px or heights up to 490 px, including numbered shortcuts on phones. Truncate only the closed long tea value. Preserve access to full options, errors and footer by internal scrolling.

## Risks / Trade-offs

- Bulk correction is no longer directly available. Cover moving one repeated aroma without disturbing its other occurrences.
- Moving tracking into the form can change tab order or accidentally submit. Verify keyboard navigation, guest tracking, pending lockout and short screens.
- Other plans modify the same requirements. Serialize edits to Tracking and workspace regions. Merge the matrix plan's paging into automatic assignment and the scroll plan's decorations around this layout. Compare both deltas before archive to prevent a later sync restoring the button or right-side tracking. Keep any paging-specific tests on the automatic path.
- The prototype review had unrelated catalog failures and board differences during concurrent work. Establish a fresh baseline and inspect differences individually.

## Migration Plan

Ship shared variants before the live composition. Keep permanent typed Live tasting stories with the pictured second infusion (85 °C, 150 ml, 4 g, 30 s), phone Details and Selections, guest, empty, pending and validation states. Compare them with the saved references before deleting the two temporary files. Revert the presentation and trigger changes together if necessary. No persisted data conversion is needed.
