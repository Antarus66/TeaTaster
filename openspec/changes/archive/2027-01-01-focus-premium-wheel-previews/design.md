# Design

## Context

The user selected A · Top tabs, revision 2, story `pages-prototypes-premium-preview--a`.
The temporary story and its exclusive helpers were removed after comparison.
Capture source: branch `codex/premium-preview` at `c63ad991` with this prototype in `/private/tmp/tea-premium-preview`.
Compare the Full wheel captures for [desktop](evidence/desktop.png) and [phone](evidence/phone.png) with permanent Style gallery stories. Compare Taste profile on [desktop](evidence/profile-desktop.png) and [phone](evidence/profile-phone.png).
The permanent stories are `organisms-style-gallery--locked-publications`, `organisms-style-gallery--locked-profile` and `organisms-style-gallery--locked-tower`. Shared catalog helpers remain.
The prototype uses the real wheel and profile scenes. Its four buttons stand in for the existing chooser.
This is a dialog study. It adds no wheel design or catalog destination.

SampleSheet initializes the view to tower. It reads a WebP from samplePath and renders another list of samples.
StyleGallery uses a single inert miniature when wheelMenu omits Lotus from samples.
The premium style union describes temporary drawings. It cannot identify every paid publication.

## Goals / Non-Goals

Show the selected wheel first. Preserve its identity through all three views.
Keep sample data independent of the draft. Keep the existing chooser, hover behavior, access checks and historical results.
Do not change the renderer artwork, public picker props, API or feature flags.

## Decisions

1. **Readability.** Separate published samples from temporary styles with a discriminated union in the design system.
   A published sample carries the exact edition, stable key, localized title and composition. A temporary sample keeps its existing style and example.
   Resolve the current published drawing through the edition registry. Do not expand the temporary style list to admit Lotus.
   Test two named offers with one style and two compositions before integration.
2. **Predictability.** StyleGallery owns the origin tile and selected key. SampleSheet accepts one resolved sample.
   Remove its list and selection callback. Mount each preview on Full wheel. Reset view and camera on exit or identity change.
   Keep the shared Dialog, focus restoration, translated Tabs, TabPanel, buttons and Alert.
   Put tabs above the illustration. Do not show the sample caption. Show aroma names in Taste profile. Replace the 485 px cap with a square bounded by available width and height.
   Use the selected spacing tokens. Allow vertical overflow for large text and short viewports.
3. **Cohesion.** A shared preview scene owns its local View and camera state.
   Use the fixed Dian Hong groups and matching TeaWheel tree for current stock examples. Preserve the separate Spring Mist path for older compositions.
   Use the production appearance resolver, AromaCircle without tasting callbacks and review ProfileScene. Allow read-only Ink group inspection to preserve its current labels. Preserve Brush wakes projections.
   Render only the selected scene. Dispose of listeners and rendering resources on exit.
4. **Coupling.** Keep the sample resolver free of drafts, network lookups and entitlement mutation.
   Use typed local profile events. Expose no apply or save callbacks. Keep the existing granted path separate.
   Use the Storybook Scene as a reference only. Production code must not import story fixtures.
   Keep the existing single-view behavior for unrelated designs without three supported views.

## Risks / Trade-offs

- A new still can become stale again. Live rendering costs more. Mount one view and test repeated exits and renderer failure.
- Larger tabs can wrap. Check all three locales, reduced motion, keyboard focus, touch and narrow screens.
- The Dian Hong change also edits the old static requirement. Reconcile both deltas before sync so the old navigation cannot return.
- Preserve thumbnails for other consumers. Rollback restores the prior viewer without a data migration.
