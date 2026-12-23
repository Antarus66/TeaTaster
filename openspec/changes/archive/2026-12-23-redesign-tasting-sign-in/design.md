# Design

## Context

`SessionProvider` renders the current sign-in chooser and owns the session's anti-forgery value and OAuth retry state. `Save` renders the existing guest prompt in the editable tasting Details panel. The header, guest home and other callers already open the same chooser. See the [proposal](proposal.md) and the [account-access delta](specs/account-access/spec.md).

## Goals / Non-Goals

**Goals** — Share one provider selection implementation across both entry points. Build the Washi sheet on the existing modal behavior. Keep the guest footer inside the bounded tasting layout.

**Scope limits** — The change is confined to frontend presentation and provider initiation. Persisting a tasting still requires a separate Save action. Backend providers, the draft format, the header tab strip and the member form retain their existing contracts.

## Approved reference

- **Story** — **A · Washi sheet**, `pages-prototypes-tasting-sign-in--a`, revision `ee9defc7f4fb`. The revision is the first 12 characters of the SHA-256 digest of the story and CSS files concatenated in that order after pruning. Source checkout `/Users/Andrii/Code/Pet/tea-taster` at base `3ec5700` plus the two local prototype files.
- **Dialog** — [1440 × 900 viewport, English](evidence/washi-dialog-desktop-en.png) and [390 × 844 viewport, Ukrainian](evidence/washi-dialog-phone-ua.png). The captures are cropped to the dialog surface.
- **Guest Details** — [1440 × 900, English](evidence/tasting-details-desktop-en.png) and [390 × 844, English](evidence/tasting-details-phone-en.png).
- **Prototype sources** — `frontend/stories/TastingSignInPrototype.stories.tsx` and `frontend/stories/TastingSignInPrototype.module.css` were retired after production verification. `LiveFixture`, paper textures and landscape assets serve other stories or production.
- **Provider treatment refinement** — The production icons are borderless, with transparent 44 × 44 px hit areas and visible keyboard focus. This supersedes the button frames in the approved reference.
- **Review status** — A was the sole approved candidate. It was exercised at both sizes in both locales with provider selection, dialog dismissal, touch, accessible names and tooltips. Prototype selection feedback represents the handoff to a provider. The prototype uses an injected footer inside the real workspace for visual comparison.

## Decisions

1. **Paper surface.** Add a reusable paper variant or composition around the shared `Dialog`, with a heading, body, close action and optional decorative slot. Reuse shared color, typography, texture, shadow and focus roles and the `Landscape` plum artwork. Center the title, explanation and icon row. Use a near-square border, a responsive width around 460 px on desktop, and a bounded scrollable region. Give content priority over illustration on short screens. Keep the close button in the upper-right, focus it on opening, preserve the modal focus trap and restore focus on dismissal. A standalone illustration overlay would duplicate that behavior.
2. **Provider controls.** Use a shared ordered provider-row composition made from design-system controls, brand glyphs and tooltips. Reuse `ui.provider` and existing close and draft copy keys. Use the approved monochrome marks, decorative inside their named buttons. Layout is a centered horizontal row in both surfaces. A separate form or display mode for each surface would let labels, order and interaction drift.
3. **Shared initiation.** Keep one frontend auth adapter owned by the session layer. Both entry points submit through the existing Django provider POST with its session-issued anti-forgery proof and existing same-origin return behavior. Keep loading, session retry and authenticated profile rendering on the existing session state path. Reuse offline guidance before a provider handoff and reopen the same paper chooser for the established callback retry path. Leave draft claiming, collision resolution and saving in their current owners. A separate auth route would duplicate these responsibilities.
4. **Footer placement.** Use the live workspace's existing guest Details composition and shared scroll slots. Show the device note once. Give the footer its own label, rule and provider row. A flexible desktop wash may fill space above the footer when available and yields to content. On a phone, place the footer in the Details row and keep it out of the collapsed or selections state. Preserve the editable full-wheel mode and the existing profile views. Use controlled layout and focus handling from the workspace. The prototype's DOM portal was used to compare placement without editing the app.
5. **Permanent coverage.** Add typed stories for the reusable Paper dialog, provider controls and the session chooser. Update the live guest page stories to exercise both entry points on desktop and phone with local fixtures in English and Ukrainian. Include keyboard, touch, network or session recovery and layout states. Verify the page and chooser against the captures before retiring the temporary story and stylesheet.

## Risks / Trade-offs

- Icon-only actions rely on logo recognition on touch. The visible sign-in heading, provider marks, target sizes and localized accessible names carry the action. Verify them on both surfaces and inputs.
- A tall illustration or fixed footer can obscure actions at 320 × 568. Constrain the modal, let decoration yield to content and keep the footer in the bounded Details grid.
- Redirects and retries can interrupt an active draft. Exercise the existing mocked provider callbacks and verify local draft identity, cancellation, collision handling and explicit Save.
- The active tab-strip change shares the header area and some verification artifacts. Keep its header slot isolated from the chooser and coordinate the work through the shared live stories and boards.

## Migration plan

Ship the frontend and catalog coverage together. Roll back by reverting the frontend change as a unit. The backend contract and persisted data use the same format in either revision.
