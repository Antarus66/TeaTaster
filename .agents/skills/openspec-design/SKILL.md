---
name: openspec-design
description: Explore Tea Taster UI changes with switchable Storybook prototypes and require the user's choice before OpenSpec Propose. Use for visual or interaction design, including direct UI proposal requests. Skip changes without visible UI impact.
---

# Choose a design in Explore

Use [$prototype](../prototype/SKILL.md) and its [UI branch](../prototype/UI.md).
For Tea Taster, Storybook replaces the app route and switcher. OpenSpec owns
the handoff. Do not edit production code, create branches, commit or promote
a prototype as part of this skill.

1. Identify the design question and affected screen. Check for an explicit user
   selection for this exact scope and revision in the conversation or an existing
   decision record. Reuse it if current. If evidence is missing, show existing
   options again or create them below. Respect read-only requests and leave
   the decision pending if you cannot show the options.
2. Follow [AGENTS.md](../../../AGENTS.md) and the [catalog guide](../../../frontend/stories/README.md).
   Inspect the nearest page story, component API and tokens. Limit source edits
   to an isolated `frontend/stories/<Topic>Prototype.stories.tsx` and its local
   prototype fixtures, plus [wheel catalog registration](../../../AGENTS.md#wheel-catalog)
   for wheel, profile and evolution studies. Compose shared components with the real theme,
   identical deterministic data and in-memory interactions. Flag missing shared
   controls for planning and disclose approximations.
3. Default to three named story exports A/B/C. Use `Tea views/<Topic>` for wheel,
   profile and evolution studies. Register each candidate by wheel name and mode,
   verify its catalog link and share the catalog alongside the direct links.
   Use `Pages/Prototypes/<Topic>` for other interface studies.
   Vary hierarchy, layout or interaction meaningfully within scope. Use the
   sidebar to switch. Run `npm run storybook` from `frontend/`, inspect each
   option at phone and desktop sizes in English and Ukrainian, exercise the
   key interaction and follow repository verification rules. Report any gaps.
4. Share verified direct story links from the running catalog, a visual preview
   and one tradeoff per option. Keep the catalog available for review. Ask the
   user to pick one. A recommendation, silence or viewing a story cannot select
   it. For a hybrid or revision, render the updated option and get a fresh pick.
   Keep the proposal blocked while the choice is unresolved.
5. Keep all candidates while a choice or revision is pending. On an explicit
   pick, echo the story ID, revision, defining behavior and prototype paths.
   Immediately prune this review's rejected exports and branches, even if the
   user stays in Explore. Check references and local edits first. Remove only
   catalog links, helpers, artwork and fixtures exclusive to discarded options. Never sweep
   by filename. Preserve shared files, unrelated work and ambiguous edits.
   In read-only mode leave everything intact. Report any deferred cleanup.
6. Keep the chosen title, export and dependencies stable. Check the Storybook
   index for just that option within this review, reopen its original URL and
   exercise the key interaction. Resolve regressions before handoff. Keep the
   winner available until [Apply](../openspec-apply-change/SKILL.md) verifies
   its production replacement. Selection alone leaves the user in Explore.
   Resume [Propose](../openspec-propose/SKILL.md) only if requested.
