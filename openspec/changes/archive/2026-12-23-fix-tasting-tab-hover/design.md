# Design

## Context

[ProfileWorkspace](../../../../frontend/components/profile/workspace/index.tsx) supplies the same header tabs to live tasting, owner review and public review. In [ProfileControls.module.css](../../../../frontend/design-system/ProfileControls.module.css), the group draws its baseline and each button draws its inset face. The shared action hover also fills the full button. A [global brightness filter](../../../../frontend/styles/globals.css) further darkens the hovered tab. Both affect the [reported overlap](proposal.md#why).

## Approved reference

[A · Soft wash](evidence/desktop.png), revision 1, story `pages-prototypes-tasting-tab-hover--a`. Spring Mist opens on Full wheel. The pointer is over Taste profile in each capture.

| Viewport | Ukrainian screen | English header detail at 2× |
| --- | --- | --- |
| Desktop 1440 × 900 | [Desktop](evidence/desktop.png) | [Inline icons](evidence/desktop-header.png) |
| Phone 390 × 844 | [Phone](evidence/phone.png) | [Stacked icons](evidence/phone-header.png) |

The phone reference uses a hover-capable pointer at phone width. Touch alone has no hover state. After selection, all three tab hovers matched the original captures pixel for pixel in both languages and sizes.

Source checkout `/Users/Andrii/Code/Pet/tea-taster`, branch `main` at `c5fe95acff627bd190d854cde2f8ac01635365a1` with local changes. [Permanent example](http://127.0.0.1:6024/?path=/story/molecules-profile-controls--header-hover&globals=locale:ua). The temporary file was `frontend/stories/TastingTabHoverPrototype.stories.tsx`, export `A`. Its preview helper is inline. There are no exclusive external fixtures or helpers. Keep the shared `LiveFixture.tsx` and `profileFixtures.ts` in `frontend/stories/`. Apply removed the temporary file after production comparison and retained these screenshots.

## Goals / Non-Goals

Match the [tab states](specs/atomic-components/spec.md) with the existing header placement. Keep the current button dimensions, accessible names, selection logic, panel controls and theme. No route overrides, new tokens or hover event handlers are needed.

## Decisions

1. **Keep the full target transparent.** Override the action hover background and global brightness filter locally for header tabs. Changing the generic button would affect other controls. Shrinking or clipping the button would compromise its 44 px target or focus indicator.
2. **Use the existing inset face.** For inactive tabs on hover-capable devices, use `--tt-color-selected-ink` at the resting weight and a 7% mix of `--tt-color-green` with transparent. Preserve the rounded top corners. End the wash at the existing bottom inset plus the 1 px line thickness. The inset changes from 6 px to 1 px at widths of 470 px and below, where icons stack. A fixed desktop offset would leave a gap on narrow screens.
3. **Keep selection independent.** Fade the inactive background over 140 ms with ease-out only when motion is allowed. Activation must immediately show the existing strong label, 12% wash and 3 px green edge. Keep the focus outline and the linked panel behaviour of [Tabs](../../../../frontend/design-system/Tabs.tsx). CSS can follow the existing selected state without a second source of truth.

## Risks / Trade-offs

- A transparent button alone can still leave the inset face covering the rule. Compare pixels at and below the baseline before and during actual pointer hover. Also assert the inactive face changes, so missing hover feedback fails the test.
- The prototype supplies its own styles. Verify the permanent Profile controls stories without those overrides first. Then compare Live tasting and Review against the saved captures and A. Check both sides of the 470 px breakpoint, keyboard focus, touch and the independent panel tabs.
