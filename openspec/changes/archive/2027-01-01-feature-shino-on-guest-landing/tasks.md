# Tasks

## 1. Shared renderer and sample

The design system owns this work. The current Dian Hong fixture and released Shino renderer on main satisfy the implementation prerequisites.

- [x] 1.1 Extend the shared sample drawing to render Shino’s wheel, Painted Petals 2D and Kiln freckles 3D at the requested projection time. Retain the existing sample callers, camera contract, localized unavailable state and cleanup on unmount.
- [x] 1.2 Wire the shared eight-infusion Dian Hong groups and the Dark honey, Malt and Cocoa toggles into this landing sample. Test the 38 original observations, remove/restore/all-off, other notes’ intensities and consistent order across the three artworks.
- [x] 1.3 Add typed Sample wheel stories for the new states, including Shino at each pose and renderer failure. Check movement between stops, independent keyboard/pointer rotation and Home reset. Update the shared component API documentation and verify the rendering contract before shell integration.

## 2. Guest home

The shell owns layout, captions and actions. Begin integration after task 1.3 passes. Coordinate overlapping page and journey edits with the existing guest landing change.

- [x] 2.1 Compose Citrus, Shino and Ripple pools in the guest scene using the shared components and existing theme. Implement the desktop artwork widths and the phone two-row layout from the approved reference. Retain all three stage controls, scroll cue and short-screen footer access.
- [x] 2.2 Localize edition names, tier and default captions in English, Ukrainian and Czech. Use the existing public current-publication identity when available. Cover Citrus default, another displayed default, a default outside the lineup and an unresolved default. Verify Start still resolves the current publication and Resume preserves an existing draft.
- [x] 2.3 Integrate the shared notes with the existing guest journey. Exercise first visit, existing draft, session recovery, illustration failure, reduced motion and keyboard/touch use. Check that changing stage, language, viewport or sample notes preserves current choices and leaves draft state intact.

## 3. Permanent stories and verification

The page and wheel-catalog checks depend on the integrated shell. One writer owns the catalog links and their tests.

- [x] 3.1 Update the typed Guest, Guest Profile and Guest Evolution page stories, guest interaction tests and responsive gateway journeys. Link the permanent pages from Citrus, Shino and Ripple pools in all three catalog modes. Align landing-only production links with the new lineup and preserve unrelated wheel studies.
- [x] 3.2 Inspect the stories with npm run storybook. Compare Wheel, 2D and 3D with the six approved captures. Measure artwork boxes and verify caption clearance, keyboard focus, reflow, full outlines and visible actions in English, Ukrainian and Czech at 1440 × 900, 390 × 844 and 320 × 568. Exercise 820 and 821 px, short screens and browser zoom. Review changed board 5 against the selected reference before accepting any visual baseline.
- [x] 3.3 From frontend run npm run build-storybook, npm run test:storybook -- wheels/, npm run verify:design and npm run verify:frontend. Exercise the guest resize, footer/reduced-motion, sample toggle, rotation, Start and Resume journeys through the gateway. Record links, results, TypeScript review, architecture decisions and any remaining gaps.
- [x] 3.4 After permanent story and gateway parity pass, retire only the selected LandingProportionsPrototype story, its three exclusive helpers/styles, and its temporary catalog links and checks. Rebuild, verify no stale references remain, and reopen the nine permanent destinations on desktop and phone with the intended mode and locale. Record the replacements beside the retained screenshot evidence.

## Workflow follow-up

- At spec sync and archive, apply the overlapping guest requirements from redesign-guest-landing first. Apply this delta last and check the final guest-home and Cloudy Mountains default scenarios together.

## Implementation evidence

The shell owns the ordered lineup, localized captions and breakpoint. The shared sample renderer takes the typed design, selected IDs and projection time. It uses the published Shino artwork and existing Kiln lifecycle. Design ordering is explicit, Start and Resume retain their callbacks, sample data stays in the design system and public default discovery stays in the shell.

The permanent page stories are `pages-history--guest`, `pages-history--guest-profile` and `pages-history--guest-evolution`. In each stage the illustrations measured 280 / 477 / 280 CSS px at 1440 × 900 in English and 126 / 300 / 126 at 390 × 844 in Ukrainian. The 320 × 568 Czech layout, the 820/821 px breakpoint and the rotated Shino ceramic were exercised. Board 5 was compared with the approved desktop screenshot on macOS and Linux. Five isolated gateway journeys passed, covering desktop/phone resize, draft start and resume, sample toggles, reduced motion and independent rotation.

All 22 wheel catalog checks passed. Each of the nine production destinations also opened in the intended stage from the English desktop and Ukrainian phone catalogs. At verified 200% native Chromium zoom (1440 to 720 CSS px), the page reflowed into its phone layout, kept all three wheels within the viewport and allowed scrolling to the footer.

After integration with the released Shino iron seam change, `npm run verify:frontend` passed TypeScript, lint, formatting, architecture, 827 unit tests, 894 Storybook checks, all 19 visual boards, the production build and continuity checks. The guest board also passed in the pinned Linux browser. The design check's initial board failure exposed two repeatable macOS glaze rasters. Both were inspected and the exact full-frame comparison was verified by the 19-board rerun and the full frontend suite.

Integration with the shared Dian Hong update preserves its full wheel highlights and filters both picks and intensities. The responsive gateway journey verifies 38 observations initially and 30 after removing Dark honey on each wheel. All five affected gateway journeys passed again, and the desktop references were reviewed with the updated prompt and highlighted aromas.

The interactive guest sample also retains direct aroma selection on each flat wheel. The gateway clicked Dark honey on the central Shino and activated a new aroma from Citrus with the keyboard. All three artworks reflected both edits through resizing and locale changes. The five gateway journeys, all 15 affected page and renderer stories, and the unchanged post-integration guest board passed.
