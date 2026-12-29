# Design

## Context

See [the proposal](proposal.md) and the [administration](specs/wheel-catalog/spec.md) and [picker](specs/tasting-styles/spec.md) requirements.

The Django wheels feature builds `management_rows` and the current catalog from published descriptors. `offered_editions` puts Shino first and returns a mapping keyed by **wheel ID**. Its values carry **publication IDs**. `visible_previews` follows a fixed list. The gallery separately sorts Shino first, then renders free editions, premium editions and samples. `useWheelOptions` already refreshes the menu before opening and keeps the draft intact.

## Goals / Non-Goals

Give one installation a predictable picker sequence. Keep the existing initial order and let administrators move even the default or a disabled row. Preserve all wheel identities, offer restrictions and versioned data. Personal preferences, cross-section moves, changes inside a wheel and live updates to an already open dialog are outside this change.

## Decisions

### Selected interaction and review evidence

[A · Inline handles](evidence/desktop.png), revision 1, story ID `pages-prototypes-wheel-order--a`. The user selected this design with immediate saving on drop. Both captures show Citrus moved from fourth to first while Shino remains the default.

| [Desktop · English](evidence/desktop.png) | [Phone · Ukrainian](evidence/phone.png) |
| --- | --- |
| 1440 × 900 viewport, full page | 390 × 844 viewport, full page |

Source checkout at handoff is `tea-taster` on `main` at `427b721ec68466c3a3882138bd43ead071f999f8` with local edits. The temporary source is `frontend/stories/WheelOrderPrototype.stories.tsx` with exclusive files `fixture.ts`, `order.module.css` and `useMove.ts` in `frontend/stories/WheelOrderPrototype/`. The study uses existing typography, controls, artwork and deterministic rows. It simulates writes in memory and resets on reload. Rejected options have been removed. The study remained available through production verification.

**Prototype checks.** The selected story passed pointer, simulated touch, two-tap, keyboard, focus and cancellation checks at desktop and phone sizes in English, Ukrainian and Czech. After pruning, its original URL and reduced-motion behavior were checked again. Both live and built indexes contained only A for this study. The selected frontend passed `npm run verify:frontend` and an isolated copy passed `npm run verify:design` with 635 unit tests, 613 catalog checks and 19 visual boards. Ten existing gateway cases passed for availability, Citrus, gallery behavior and release decisions. These checks cover the prototype and existing product behavior. These prototype checks preceded the persistence, concurrency and strict API checks recorded during Apply.

The study was retired after the [production comparison](verification.md). The permanent [administration example](http://127.0.0.1:6024/?path=/story/pages-administration-wheel-availability--reordered) and [tasting example](http://127.0.0.1:6024/?path=/story/pages-tasting-wheels--reordered) exercise the production controls.

### Production interaction

During Apply the user clarified that the only groups are Free wheels and Premium wheels. This supersedes the third heading and separate preview numbering in revision 1. Keep the selected inline controls and save behavior. Recheck both layouts against that revision allowing for the single continuous premium list.

- Use the existing paper page, breadcrumb, count, heading, wheel thumbnails, default action and switches. Give Free wheels and Premium wheels separate lists. All five premium choices share one sequence. Number enabled choices from 1 within each list. Show a dash on a disabled row. Its handle still works.
- On desktop place a six-dot grip and number before the thumbnail, with existing actions aligned right. On phones keep the handle and switch at the edges, let names wrap and place the default action below the name. Keep a 44 px target and normal scrolling outside the handle.
- Capture the pointer on the handle. Show the moving row and an insertion line before an earlier target or after a later target. Insert at the target's former index and shift intervening rows. Cancel on Escape, pointer cancellation, lost capture or an invalid drop. A tap selects a source and another handle selects its destination. Tapping the same handle cancels. Prevent a synthetic click after a drag from starting another move.
- Arrow keys move one place with no wrap. Keep focus on the moved handle and announce its localized name, new position or disabled state and save outcome. Provide visible focus, a non-color selection cue and reduced-motion behavior. No gesture on a visibility or default control starts a drag. A section with fewer than two rows needs no active handle.
- Show a provisional move while saving. Prevent overlapping edits while the request is pending. Announce success only after confirmation. On rejection restore the confirmed sequence, announce the error and offer a fresh read. On conflict show the current server order before further edits. On an uncertain result require a refresh before retrying.

### Persist stable identities on the catalog head

Add a non-editable `Head.picker_order` JSON field with callable default `dict` in one additive `tea` migration. Each configured section maps to a list of canonical string IDs. Use decimal `Wheel.pk` strings for editions and existing sample keys for previews, as in management rows. Scope the IDs by section. A version ID would lose the preference on publication. Storing ranks on wheel records would also require a separate home for samples.

Keep one ordering rule in the wheels package. First obtain the existing eligible published editions, including disabled ones, and the known previews. Determine the section from the published premium classification or preview identity. For each section retain recognized IDs in saved order once, skip obsolete IDs and append unlisted eligible items in the established fallback order. Never offer an excluded, unsupported or unpublished wheel through the ordering data.

Use that sequence in management and current reads. For `alternatives`, fill the existing free and premium slots from their respective ordered lists, then omit hidden choices. This preserves the exact interleaved API sequence before customization and the relative order within each gallery section afterwards. Project `previews` in their relative order within Premium wheels and filter hidden keys. For a customized premium group, include the public keys of enabled editions and styles in `premium_order`. Older catalogs use premium editions followed by styles. Keep the existing base query and seed fallback independent of picker order. Resolve the default by `head.default_wheel_id`, even when it appears last. Keep the current read at its existing three queries. Pinned reads bypass this projection.

### One protected write per move

Reuse `WheelAdmin`'s existing admin view at `/admin/tea/wheel/availability/`, active staff superuser check, CSRF token and private response policy. Keep the existing enable, disable and default form behavior. Send the reorder form to the same origin with `action=reorder`, exactly one section (`free` or `premium`), and repeated `before` and `order` fields for the complete old and new section sequences, including disabled rows. A private form action keeps the operation out of the public v2 surface.

The view parses input. A wheels service locks `Head(pk=1)` in one atomic transaction using the existing lock order for visibility, publication and default edits. Recompute that section under lock. Reject malformed input, duplicate values and an inexact permutation. If the reviewed sequence has changed, reject the stale move. Only replace this section's order on the locked head, preserving other sections and fields. Skip an unchanged write. Roll back on failure. Comparing the reviewed IDs handles competing reorders without another revision field.

Use an asynchronous form submission for this action so the list keeps its scroll and focus. Confirm only a bodyless 204. Return 400 on invalid input and 409 on stale state. Treat denied requests, redirects to login and network failure as unconfirmed. Restore authoritative rows through the protected page GET on conflict or recovery, retaining a localized explanation. Do not retry a stale permutation automatically.

### Shared controls before integration

| Review | Decision |
| --- | --- |
| Readability | Name the section, visible rank and insertion target separately. Keep pointer mechanics out of row markup. |
| Predictability | Use a single move operation for pointer, two-tap and keyboard input. Only a completed move invokes the order callback. |
| Cohesion | Extend the shared design system's `WheelAvailability` first. Compose a focusable handle from `Button` and the shared icon system, reuse `WheelPreview`, tokens and existing switches. Keep localized copy and interaction tests with the control. |
| Coupling | Keep form transport in the shell's `WheelAdministration` entry. Tasting consumes only the refreshed catalog. Neither feature imports the other's state. |
| TypeScript | Keep `WheelRow` and existing `WheelAction` intents. Add a typed order callback with a section union and readonly ID arrays. Narrow pending, success, rejection and conflict states. Release capture and clean up listeners on cancellation and unmount. |

Remove the forced Shino sort from `StyleGallery`. A stable free filter and a single premium grid preserve the configured order in both layouts. The grid looks up cards by public key and uses editions followed by styles for older responses. `SampleSheet` renders the enabled style sequence. Preserve the distinction between absent previews and an explicitly empty list. Keep the current access, active marker, focus return and offline behavior. A client-only order would fail across devices and the existing server order alone cannot override the extra client sort.

### Contract and verification

Add optional `premium_order` to the current wheel via `WheelSerializer`. Keep `alternatives`, `previews` and negotiated controls unchanged in shape. Shell and tasting retain `CurrentWheelEnvelope` and `CurrentWheelV2Response` from their own feature types. Keep the shell's unwrapped `CurrentWheelResponse` and tasting's `PinnedWheelEnvelope` and `PinnedWheelV2Response`. Preserve explicit service promise outputs, generated validation and the shared `publishedWheel` domain checks. No ranks or admin IDs enter a public representation.

Use independent expected sequences in synthetic examples and strict gateway checks. Cover JSON and `application/vnd.tea-taster+json` for current and pinned GETs, including initial and reordered responses, hidden and restored choices, empty samples, default independent of order and unchanged pinned data. Check malformed options and duplicate previews at their validation boundaries. Assert ordered arrays without sorting test results. Restore disposable catalog state between cases. Run generation and comparison against development and require `npm run api:test` and strict `npm run api:verify` after generation and again at sign-off.

Keep permanent stories under Pages / Administration / Wheel availability and the existing Style gallery and Tasting wheels groups. Include pending, failed, stale, disabled and single-row states, keyboard focus, touch and translated layouts. Compare the production views with the selected captures. Verify through the gateway with an administrator and an independent active tasting before retiring the study.

## Risks / Trade-offs

- A stale page could erase an edit → compare the full previous section under the same lock as the write and refresh on conflict.
- A hidden or newly published item could shift positions → retain disabled IDs, apply visibility last and test publication changes and reseeding.
- Dragging could interfere with mobile scrolling → reserve pointer capture for the handle and offer two-tap and keyboard input.
- A previous browser bundle can still force Shino first → deploy the gallery and protected admin bundle with the server and verify the resulting public order.

## Migration Plan

Apply the additive head migration before running the new server. Verify a populated installation with no saved preferences and unchanged published versions. Build the admin bundle and application together, then verify a reorder, a reload and a fresh picker read. To roll back, restore the previous bundles and server together and leave the extra field in place so the saved order survives. Reverse the migration only after preserving the order if it is still needed.
