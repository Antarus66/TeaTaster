# Design

## Context

See [the proposal](proposal.md) and [the shared control requirement](specs/atomic-components/spec.md). The current `ProviderActions` renders three monochrome Material icons. `SignInOptions` already owns notice links, loading, offline handling and session failures. The same instance pattern serves both `SignInDialog` and the guest footer passed by `src/pages/new-degustation.tsx`. Change the visual control once.

## Selected design

**A · Round icons**, revision 1, story `pages-prototypes-social-sign-in--a`. These captures show the chooser from the local review on 27 December 2026. They are cropped to the dialog. The production Details footer uses the same row within its existing labeled group.

| English desktop at 1440 × 900 | Ukrainian phone at 390 × 844 |
| --- | --- |
| ![English chooser](review/desktop-en.png) | ![Ukrainian chooser](review/phone-ua.png) |

Source checkout was `main` in `tea-taster` at `0d08e75` plus the local review files below. The later CI comparison change did not alter the dialog. The preview uses the existing theme, paper, plum landscape and legal links. Selection displays the provider name in memory. It issues no sign-in requests. Production keeps the account callback and omits that preview feedback.

- Temporary story at `frontend/stories/SocialSignInPrototype.stories.tsx`. Its exclusive files under `frontend/stories/SocialSignInPrototype/` are `signIn.module.css`, `google.svg`, `facebook.png` and `github.svg`.
- Only the selected export remains. Keep it until the replacement has been verified. Check users of each file before removing it. Leave all unrelated studies and protected catalog IDs intact.

## Goals / Non-Goals

Keep a single accessible choice for each provider, with the same prominence and interaction area in both contexts. Keep the provider names and their translations in existing localized labels and tooltips.

Provider enrollment, permission scopes, consent screens, callbacks, session transport, terms, public identity, favicon, launch configuration and publication remain with their current owners. No new runtime dependency or provider SDK is needed.

## Decisions

### Shared component and ownership

Follow the [frontend guide](../../../../frontend/ARCHITECTURE.md), Frontend Fundamentals and Google TypeScript Style in that order. Review four qualities before connecting the screens.

- **Readability.** Keep one ordered, typed provider list with one ID, name and local artwork reference per entry. Use named event handlers. A repeated switch in each screen could drift.
- **Predictability.** Preserve `SignInProvider` as the existing literal union and the public `label(name: string): string` and `onSelect(provider: SignInProvider): void` contracts. One activation invokes the existing callback once. Loading, retry and draft handling remain with the account feature.
- **Cohesion.** Place images in a dedicated design-system asset folder, with component styles and typed stories beside `ProviderActions`. Extend existing `IconButton` composition and `Tooltip`. Document it in `Components.md`. Reuse semantic target, field, spacing, focus and elevation tokens. Keep provider-specific color and sizing constraints with the artwork. A new theme-wide button variant would expose those constraints to unrelated controls.
- **Coupling.** The visual layer has no knowledge of URLs, network state, account data or routing. Keep all provider art local and decorative, behind one native button name. Prefer shared CSS Module asset aliases over inline SVG markup, remote widgets or external font loads. No flag, effect or API type generation is involved.

### Artwork and evidence

Use an unmodified official file for each service. Record which bytes actually ship, the source, applicable terms, review date and any required approval in the existing audit and notices. A downloaded file and a passing test supply no evidence of provider approval.

| Provider | Reference used for the selected preview | SHA-256 of the preview asset |
| --- | --- | --- |
| Google | [Guidance](https://developers.google.com/identity/branding-guidelines) and [asset pack](https://developers.google.com/static/identity/images/signin-assets.zip), Android + Web, light, no text, pill, SVG. Display the entire 40 px button with its own boundary. | `01485c12740ba7b0eecb07f74a83d46d9e328d496c8e610640e6a705590ac325` |
| Facebook | [Meta brand resources](https://about.meta.com/brand/resources/facebook/logo/), primary Facebook Blue logo with white letter, `Facebook_Logo_Primary.png`. Center at 20 px on white with at least 5 px clearance. | `2adfd474d91fd20c51084309ed000c1ae6cc7f5f70af14d375930f5a71301308` |
| GitHub | [Brand toolkit](https://brand.github.com/foundations/logo), `GitHub_Invertocat_Black.svg`. Fit the original aspect ratio inside 20 × 20 px on white. | `693d7abe6f899646cc2e96856723b45e95f71885a54910b2749f6decdf7e1ee1` |

Confirm use for sign-in under current provider-specific terms before shipping. Google's supplied SVG contains a gradient in a `foreignObject`. Load it as an image. If a browser or production policy prevents accurate rendering, compare the matching official high-resolution PNG with the selected design and record its hash. Never relax the content security policy, alter the mark or fetch a replacement at runtime.

### Layout and interaction

Center the row after the notice links. Allow those links to wrap independently. Space the 44 px targets 12 px apart. Keep the outer target transparent and flat at rest. Each 40 px circle contains a single mark. Match the white face and 1 px gray boundary of the Google asset for both other services. Avoid a double border. Use the shared keyboard ring and a subtle outer hover treatment. Preserve marks during touch, press and focus. Localized tooltips remain available on hover and focus. Keep focus and accessible names usable when images are unavailable.

Validate 1440 × 900, 390 × 844 and 320 × 568. Keep the short-screen behavior of the paper dialog, native focus return and scrollable Details. The header opens the chooser. Details initiates the provider directly. Cancellation reopens the ordered choices. Offline and failed session states retain the draft and the existing recovery path. Signing in does not save a tasting.

## Risks / Trade-offs

- Icon recognition varies. Verify localized names and tooltips with keyboard and assistive technology and confirm the surrounding sign-in context remains visible.
- An absent or blocked image can leave an empty circle. Assert successful decoding and visible artwork in the static catalog and built app, including high contrast checks. Preserve the accessible name and avoid forced recoloring.
- A live provider may require separate review. Record unresolved conditions in release evidence and keep public launch pending. Seek a new design decision if a provider requires a materially different layout.

## Migration Plan

First verify the artwork and the shared control contract in isolation. Then test the existing `Molecules/Provider actions` and `Pages/Live tasting` chooser and Details stories in all three languages. Compare the permanent results with the selected views, check gateway behavior with mock providers and run the complete verification suite. Keep the component contract stable for the independent authentication and notice changes in the [impact note](proposal.md#impact).

The change needs no data migration. Revert the shared control and its artwork together if a regression occurs and reopen the branding review before release. Only retire the temporary files once the permanent implementation is verified. Record results including any unavailable live proof.
