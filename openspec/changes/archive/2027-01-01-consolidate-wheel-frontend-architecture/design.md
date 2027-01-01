# A single home for wheel rendering

## Context

The [proposal](proposal.md) preserves the interface that exists after `deduplicate-wheel-compositions`. At review, `AromaCircle.tsx` owned SVG decisions, touch redirection, hints and design dispatch. `StyleGallery.tsx` combined menu filtering, presentation, focus and access. `ProfileScene/useStage.ts` and `StyleGallery/WheelPreview/journey.ts` selected cameras, geometry and colors separately. The architecture scan flagged functions of 185, 240 and 209 lines in the first three areas.

## Goals / Non-Goals

**Goals.** Locate a design and its views by name. Give a common rendering decision one owner. Make additions verifiable with the existing architecture and continuity harness.

**Non-goals.** No visual redesign, database migration, new access rule, format change or edition promotion. Keep the three temporary drawings and historical reads working until the edition change. Preserve the selected catalog prototype, including its import paths.

## Decisions

### 1. Organize by design, with shared behavior below the registry

Proposed layout under `frontend/src/` follows the existing design-system and shared-model boundaries.

```text
design-system/wheels/
  index.ts                 public design metadata and documented entry points
  catalog.ts               typed design IDs and explicit module loaders
  types.ts                 render contracts
  designs/
    Citrus/
      definition.ts
      wheel/
      profile/
      tower/
      assets/
    CloudyMountains/       GlazedCup/       InkCurrents/
    LotusFolio/            MountainFan/     RipplePools/
    Shino/                 TeaRoom/
  rendering/               common drawing, projection, motion and camera behavior
  interaction/             focus, touch, hints and intensity editing
  components/              shared wheel, preview, gallery and scene bodies
shared/models/wheel/       published identity, validation, layout, pure menu derivation
shared/models/profile/     geometry and measured points
features/tasting/          draft state, requests, switching, undo, submission
```

Group whole designs first. A global folder for each view would scatter a single artwork change again. Create only directories that own code. A wheel can delegate its 2D and 3D views to one continuous painter. Keep named components with dedicated tests, CSS modules and typed stories beside them. Keep grouped scenarios under `frontend/stories/`. The original 144-aroma Minimalist is a distinct historical rendering entry under Glazed Cup with its own discoverable alias. It must remain distinct in the reading pane.

Follow the seven-direct-source-file limit. Review the width warning for the alphabetical design directory with a recorded reason. Prefer a flat list of discoverable design directories where allowed. Do not waive enforceable limits. Use absolute `@/` imports and the existing shared public APIs. Keep established organism entry paths as thin supported adapters where needed for lazy loading, tests, independent prototypes and consumers. Avoid importing the design-system root from a registry module that the root eagerly exports. Expose a narrow secondary entry when necessary, with allowed and forbidden import tests.

### 2. Resolve a publication once

The pure wheel model validates key, style, artwork version, revision and tree shape separately from display. Preserve option reads without revisions, public roots without private edition data, prior revisions, translated names and older cached menus. Resolve to a typed rendering identity, including distinct Minimalist and Glazed Cup versions. Never infer identity from 136 aromas or shared composition membership.

The registry uses one definition per supported visual identity. Use readonly literal unions, `satisfies Record<DesignId, DesignLoader>` and explicit import paths. Separate the light index from optional rendering code. Keep one closed mapping from validated publication identities to registered designs, tested for totality. Do not duplicate backend composition trees in design definitions. Keep legacy wire names at the boundary, including `brush`, `ripple` and `folds`. A temporary style or historical drawing can be supported without enabling a new offer.

Expose the view identifiers already defined in `shared/types/profile` as `wheel`, `profile` and `tower`. Each active design supplies its wheel component, profile and evolution behavior, sample reference, pigment and camera strategy through a common typed contract. A shared implementation satisfies multiple entries. Use named inputs for complex operations, including a readonly menu object for switch requests. Preserve selection checks against the actual refreshed offer, request generation and owner. Use exhaustive discriminated unions for distinct gallery states. Validate hostile and unknown values at runtime. Avoid casts that hide a missing renderer.

### 3. Move decisions to their owners

| Current locations | Proposed boundary | Behavior to preserve |
| --- | --- | --- |
| `profile/styles/catalog.ts`, `appearance.ts`, `AromaCircle/categories/presentation.ts` | Pure identity resolution plus design-owned definitions and shared presentation sizing | Stable IDs, artwork versions, compact thresholds and category destinations |
| `AromaCircle` branches, `profile/styles/`, `profile/glaze/`, `profile/projection/paint.ts` | Design-owned SVG and painters use common projection, annotations and interaction helpers | Layer order, fan opening, touch targets, hints, trace, theme and artwork colors |
| `ProfileScene/useStage.ts`, `ProfilePanel`, `WheelPreview/journey.ts` | Shared scene preparation for geometry, localized pigments and camera defaults. Keep pointer input, frame lifecycle and preview playback separate | Fixed samples, live versus raised placement, cancel on unmount, context disposal and retry |
| `StyleGallery`, `WheelAvailability`, `useWheelOptions` | Pure ordered menu model, presentation-only tiles and dialog state, feature-owned refreshing | Hidden or disabled entries, locks, focus return, section order and stale request rejection |
| `profile/header.tsx`, `features/shell/components/Layout.tsx`, `useWheelSwitch` | Shell supplies the existing scoped access decision and generation via the tasting public boundary. The header handles placement | Guest state, flags, grants, account changes, pending saves and provider-free public pages |

Keep React hooks unconditional. Use components for design-specific effects and dispose late loaders on a change of publication or view. Keep the existing lazy Glaze ribbons module and WebGL recovery. Keep synchronous SVG where deferral would cause flicker. A single eagerly imported object containing all assets would defeat the current route boundaries.

### 4. Enforce the move before doing it

Use `frontend/verification/architecture/`, `.storybook/coverage.mjs`, existing contracts and continuity reports. Add failing fixtures for duplicate entries, unsupported version combinations, identity loss, private dependencies, eager 3D imports and story leakage. Compare the full live index, including studies absent from the minimum continuity file. Track file-qualified tests through a reviewed move map. Replacing a count with the same count cannot establish parity.

Capture post-composition evidence before moving anything. Include the current and historical Lotus pair, legacy Minimalist, hidden offers, mixed premium order, offline recovery and public projection. Move one design at a time after the contract tests pass. Start with Citrus to cover all three views, then shared Glazed Cup and Cloudy Mountains behavior, Shino, Tea Room, Lotus and the three illustrated drawings. Review existing local Shino edits before any move. Preserve compatibility adapters until their consumers are migrated. Verify the selected B story still loads.

### 5. Quality review

- **Readability.** A named renderer and a named menu operation replace nested design dispatch and positional arguments.
- **Predictability.** A validated identity determines one rendering policy. Switching, failure recovery and persistence keep distinct effects.
- **Cohesion.** A design owns its art, settings, tests and stories. Shared drawing techniques have one implementation.
- **Coupling.** The header, clients, renderers and Storybook depend on narrow interfaces. The pure model imports no React components, feature state or gallery assets.

## Risks / Trade-offs

- **Changed painter order or camera behavior.** Compare deterministic frames, geometry, interactions and recorded choices at desktop and phone sizes. Preserve existing tolerances.
- **Cycles, larger routes or stale asset URLs.** Compare public imports, route CSS, production chunks, lazy-load timing and archived destinations after each slice.
- **Conflicting changes.** Serialize wheel-related frontend edits with the composition and edition owners. Maintain the temporary presentation path until the separately tested edition cutover.

## Migration Plan

First integrate the composition change. Take a clean inventory, land its guards, then add public types and shared primitives. Migrate each design behind those entry points. Switch the common consumers, then remove only obsolete internal branches with no remaining importers. Revert an individual move through its adapter on regression. Hand the checked registry and post-move inventory to `unify-wheel-editions`. No data rollback is needed.
