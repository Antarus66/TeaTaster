# Design

## Context

The guest home already pins a sample through wheel, overhead profile and 3D evolution. The shell’s `GuestLanding` owns the steps and selected notes. The shared `SampleWheel` takes a design, selected aroma IDs and projection time. On the proposal baseline it renders Citrus, Ripple pools and Cloudy Mountains using the older six-infusion example. The current Dian Hong fixture and Shino artwork are available in the design system.

### Approved reference

The user selected **B · Shino center**, export `B`, story ID `tea-views-landing-proportions--b`. The reviewed source is [08b47cdc](https://github.com/Antarus66/TeaTaster/tree/08b47cdc935aeff1e5443aa40676667227567bd7/frontend/stories/LandingProportionsPrototype), integrated through [PR 37](https://github.com/Antarus66/TeaTaster/pull/37). The captures below show that revision. The three stage links use the same story ID with `initial:wheel`, `initial:profile` and `initial:tower`.

| Approved layout | Wheel | 2D profile | 3D evolution |
| --- | --- | --- | --- |
| Desktop, 1440 × 900 | [Wheel](references/b-desktop-wheel.png) | [Profile](references/b-desktop-profile.png) | [Evolution](references/b-desktop-tower.png) |
| Phone, 390 × 844 | [Wheel](references/b-phone-wheel.png) | [Profile](references/b-phone-profile.png) | [Evolution](references/b-phone-tower.png) |

The permanent Storybook destinations are `pages-history--guest` for Wheel, `pages-history--guest-profile` for 2D and `pages-history--guest-evolution` for 3D. In **Tea views → Wheel catalog → Reading pane**, the Guest landing link opens the corresponding view from Citrus, Shino or Ripple pools and carries the current locale. These stories render the production guest route. The six approved captures above and the reviewed source revision preserve the retired prototype.

## Goals / Non-Goals

Give Shino enough space for its rim labels to be more legible from the first view. Retain the visual hierarchy throughout the journey and keep the distinction between a sample and a real tasting clear. Wheel design, picker availability, paid access and personal tasting data are outside this change. Native browser zoom and the existing 3D gestures cover the approved interactions.

## Decisions

1. **Measure the artwork.** Apply 27/46/27 to the sum of the three square drawing widths after subtracting the two gaps. At the approved desktop viewport Shino measures about 477 CSS px and either side about 280 px. Center the three artworks on one horizontal axis and allow their localized captions to flow beneath. Size the group to the available height as well as width. At and below 820 px, center Shino above both secondary illustrations. At 390 × 844 its square is about 300 px and each secondary square is about 126 px. Keep full outlines, caption clearance, the Start action and vertical access on short displays. Treat these pixel values as reference measurements for the approved viewports.
2. **Reuse the shared drawing first.** Extend the typed sample design support for Shino and reuse its published wheel, Painted Petals profile and Kiln freckles 3D renderer, including loading, teardown and accessible unavailable-artwork feedback. Use the same edition-aware renderer inputs as the live views and keep the projection-time contract for the continuous approach to each stage. The wheel, 2D and settled 3D should match the reference artwork. Keep Ripple pools and Citrus on their existing render paths and preserve other supported sample callers, including the Cloudy Mountains story.
3. **Use one sample throughout.** Read the eight groups and 38 initial observations from `frontend/src/design-system/profile/dianHong.ts`. Filter the three interactive notes by stable ID across all editions. Preserve infusion order, unrelated observations and intensities. An artwork click cannot start or alter a draft. Direct stage selection, scrolling, rotation, Home reset, reduced motion and keyboard/touch controls follow the existing guest journey.
4. **Distinguish featured, free and default.** Each figure has its localized edition name and access caption. Use the published edition identity from existing public current-wheel discovery for the Default marker. While the identity is unknown, show tier alone. If the current default is outside the three, all three retain their ordinary tier captions. Keep using the draft service to resolve the current publication at Start. The guest sample and captions can render without personal grants.
5. **Keep the feature boundary small.** For readability use a named, ordered featured lineup in the shell. For predictability pass explicit typed design, selected notes and shared projection time to the drawing. For cohesion colocate the two responsive layouts with `GuestLanding` and localized text with the existing translation resources. For loose coupling give the sample renderer only the data and appearance it needs. Keep shell fetching, draft actions and Storybook fixtures outside it. Use existing theme spacing, typography, Button, Heading, SiteHeader and LegalFooter. Review the TypeScript design union and preserve the existing `GuestLanding` callbacks and consumers.
6. **Keep a permanent reference.** Update `Pages/History` Guest, Guest Profile and Guest Evolution and the Sample wheel stories. Link the three page stories from every applicable Citrus, Shino and Ripple pools tab in the Wheel catalog. Retire this temporary B only after those destinations work and match the six captures.

## Risks / Trade-offs

- The center has more room, but dense rim text remains small on a phone. Compare the central rim at native scale and its sector boundaries in each locale. Preserve native zoom, full artwork and unobstructed captions.
- Copying the prototype’s discrete renderer could lose the intermediate scroll poses. Verify ordinary scrolling, direct navigation, reduced motion and per-wheel rotation in the production component.
- `redesign-guest-landing` introduced the shared-sample and guest-scroll requirements in a pending delta. Sync that predecessor before this change. Keep the approved historic screenshots with their original changes and compare this revision against the six files above.
