# Design

## Context

The tasting already protects a WheelVersion with its tree and translations. The old Style preference lives only in the open workspace. Historical records cannot recover a choice never recorded. Existing drafts and versions without artwork use the original T room rendering.

## Goals / Non-Goals

Preserve the selected catalog and renderer together in all private views. Let guests and members switch editable drafts. Keep the existing session flag, account boundaries and public allowlist. No payments, subscriptions, premium activation, deployment or new external service.

## Decisions

### Publication and HTTP

- Keep one tea app and one migration sequence. Wheels owns reusable Wheel, Family and Aroma entities, ordered relations, version publication and Django admin. Preserve CatalogNode UUIDs used by Pick, including distinct IDs for the two meanings of Lime. Backfill the legacy T room tree and publish Lotus using the same identities. Seed Minimalist from the selected 16-family, 144-aroma fixture using explicit shared seed keys. Keep the original editorial and translation workflows intact. Publish new editions transactionally, protect snapshots and serialize changes to the free default. Preserve customized installations and repeated seeding.
- Keep immutable renderer metadata with each published version. V2 Wheel has additive optional `edition` shaped as `{key: string, name: string, style: string, artwork_version: number}`. Initial keys are `minimal`, `room`, `lotus`, with styles `minimalist`, `classic`, `lotus` and artwork version 1. Historical premium styles use `brush`, `ripple` or `folds`. V2 current returns the default plus `alternatives`, an array of the available free editions each with its numeric version `id`. One version describes one wheel. Follow existing pinned wheel navigation for the complete target. Preserve legacy v1 and public sharing contracts. Private tasting detail uses the pinned edition. Retain the numeric save contract, owner locks, fingerprint, retry and historical validation. Reject forged new premium saves independently of the flag or manual grant.
- Keep generated types and runtime validators paired. The coordinator supplies shared WheelEdition and WheelOption types and optional fields on Wheel and ReviewWheel. Feature response aliases and explicit service outputs use the generated wheel envelope. Check independent examples and strict real current, pinned, detail, public and create/replay cases through the disposable gateway.

### Approved interaction

[Desktop](visuals/desktop.png) · [Phone](visuals/phone.png) · [Hover](visuals/hover-sequence.png) · [Review](visuals/review.png)

Source checkout `/Users/Andrii/Code/Pet/tea-wheel-d28/integration`. Selected `pages-prototypes-wheel-picker--d`, revision 4, in `frontend/stories/WheelPickerPrototype.stories.tsx` and its exclusive `frontend/stories/WheelPickerPrototype/` fixtures. Preserve these until permanent stories and comparisons pass. Only the picker, switch and saved wheel behavior are in scope. Keep existing application chrome, forms, accessibility, intensity, navigation and review tools. The approved Minimalist sample defines the initial drawing pending future revisions. Use the existing administration surface.

- Extend the shared StyleGallery and the coordinated artwork before connecting views. Three equal square columns above 740px, free row first. Keep horizontal rows on phones. Only the hovered circle previews the Spring Mist example, following the profile projection to 3D and back. Cancel immediately on exit, close, loss of eligibility or motion preference change. Keep touch and reduced motion static, keyboard controls and preview sheets usable, and locked samples independent of tasting data.
- The coordinator adds optional ProfileWorkspace props `edition?: WheelEdition` and `picker?: {options: readonly WheelOption[]; choose: (option: WheelOption) => void}`. Design system owns the header portal, rendering for live and saved views, localized labels, gallery events and Result. The feature supplies edition and picker on editable drafts only. Never enable the gallery on saved or shared pages. Current session gating belongs to the existing shell. Keep controls unavailable for pending submissions. A saved premium wheel grants no new use.
- Tasting owns draft replacement and the passive removed-aroma summary with immediate undo. Keep matching IDs, assignments and intensities across infusions. Use the storage revision and owner checks, reject stale fetches and preserve work on failure. Refresh the selection in the three views without resetting unrelated form state. Readability comes from separate presentation and domain functions. Predictability comes from a single atomic draft edit. Keep reconciliation with draft tests for cohesion. Typed props limit coupling to services. Narrow renderer keys and clean up effects, frame requests and listeners.

## Risks / Trade-offs

- The old style cannot be inferred. Legacy versions keep Classic. Public output retains its restricted tree and never exposes access or account metadata.
- Free choices use pinned trees fetched on demand. A failed switch must leave a usable local draft. Disabled flags hide the chooser without replacing a pinned tree.
- The permanent design system uses local specimens and production controls. Run both frontend gates, backend verification, strict API checks and affected journeys before prototype cleanup.
