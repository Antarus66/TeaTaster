# Tasks

## 1. Shared renderer and sample

The design system owns this work. The current Dian Hong fixture and released Shino renderer on main satisfy the implementation prerequisites.

- [ ] 1.1 Extend the shared sample drawing to render Shino’s wheel, Painted Petals 2D and Kiln freckles 3D at the requested projection time. Retain the existing sample callers, camera contract, localized unavailable state and cleanup on unmount.
- [ ] 1.2 Wire the shared eight-infusion Dian Hong groups and the Dark honey, Malt and Cocoa toggles into this landing sample. Test the 38 original observations, remove/restore/all-off, other notes’ intensities and consistent order across the three artworks.
- [ ] 1.3 Add typed Sample wheel stories for the new states, including Shino at each pose and renderer failure. Check movement between stops, independent keyboard/pointer rotation and Home reset. Update the shared component API documentation and verify the rendering contract before shell integration.

## 2. Guest home

The shell owns layout, captions and actions. Begin integration after task 1.3 passes. Coordinate overlapping page and journey edits with the existing guest landing change.

- [ ] 2.1 Compose Citrus, Shino and Ripple pools in the guest scene using the shared components and existing theme. Implement the desktop artwork widths and the phone two-row layout from the approved reference. Retain all three stage controls, scroll cue and short-screen footer access.
- [ ] 2.2 Localize edition names, tier and default captions in English, Ukrainian and Czech. Use the existing public current-publication identity when available. Cover Citrus default, another displayed default, a default outside the lineup and an unresolved default. Verify Start still resolves the current publication and Resume preserves an existing draft.
- [ ] 2.3 Integrate the shared notes with the existing guest journey. Exercise first visit, existing draft, session recovery, illustration failure, reduced motion and keyboard/touch use. Check that changing stage, language, viewport or sample notes preserves current choices and leaves draft state intact.

## 3. Permanent stories and verification

The page and wheel-catalog checks depend on the integrated shell. One writer owns the catalog links and their tests.

- [ ] 3.1 Update the typed Guest, Guest Profile and Guest Evolution page stories, guest interaction tests and responsive gateway journeys. Link the permanent pages from Citrus, Shino and Ripple pools in all three catalog modes. Align landing-only production links with the new lineup and preserve unrelated wheel studies.
- [ ] 3.2 Inspect the stories with npm run storybook. Compare Wheel, 2D and 3D with the six approved captures. Measure artwork boxes and verify caption clearance, keyboard focus, reflow, full outlines and visible actions in English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. Exercise 820 and 821 px, short screens and browser zoom. Review changed board 5 against the selected reference before accepting any visual baseline.
- [ ] 3.3 From frontend run npm run build-storybook, npm run test:storybook -- wheels/, npm run verify:design and npm run verify:frontend. Exercise the guest resize, footer/reduced-motion, sample toggle, rotation, Start and Resume journeys through the gateway. Record links, results, TypeScript review, architecture decisions and any remaining gaps.
- [ ] 3.4 After permanent story and gateway parity pass, retire only the selected LandingProportionsPrototype story, its three exclusive helpers/styles, and its temporary catalog links and checks. Rebuild, verify no stale references remain, and reopen the nine permanent destinations on desktop and phone with the intended mode and locale. Record the replacements beside the retained screenshot evidence.

## Workflow follow-up

- At spec sync and archive, apply the overlapping guest requirements from redesign-guest-landing first. Apply this delta last and check the final guest-home and Cloudy Mountains default scenarios together.
