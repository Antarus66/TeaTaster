# Frontend rendering and menu verification

## Ownership and review

The rendering owner worked in the shared wheel model, design system, tasting switch and shell placement boundary on the local tree at `e08f7720`. The catalog owner updated affected prototype imports. Existing Shino clay, drawing and label edits traveled with the implementation. Keep the compatibility exports for the original Shino glaze and petal studies.

- Readability. Each design starts at its `definition.ts`. Shared `FaceProps` supply the same tree, selection and interaction state to the typed face table.
- Predictability. Immutable publication descriptors resolve at the shared boundary. The UI derives visible options with a pure menu adapter. Route access and draft writes stay in tasting.
- Cohesion. The drawing, profile specializations, CSS, dedicated tests and local story examples move together. Camera selection, labels and geometry live in one scene adapter. Focus, touch and intensity share one interaction directory.
- Coupling. The public design entry contains metadata only. The Glazed Cup WebGL module stays behind a dynamic import in `wheels/designs/GlazedCup/profile/useTower.ts`. A stale effect ignores a late import. The shared model has no visual or story imports.
- TypeScript. `satisfies Record<DesignId, Design>` checks registry coverage. `satisfies Record<Artwork, ComponentType<FaceProps>>` checks renderers. The switch takes a named, readonly menu argument. The shell separately supplies header placement and a feature access scope.

The initial guard rejected the missing registry while its two controls passed. Before the promotion, the focused jsdom run passed 191 tests in 27 files. The final targeted jsdom run passed 242 tests across 32 files. Four registry architecture controls passed. Nine collection cases exercise English, Ukrainian and Czech labels and colors, ring identities, keyboard selection and stable family keys. Strict TypeScript, focused ESLint and Prettier checks passed. See the combined browser evidence in the edition change. The nine direct design directories are a deliberate width advisory. Each leaf stays within the direct source-file budget. Full-repository continuity, deployment and browser outcomes are reported by the integration owner.

## Move map

The longest matching prefix wins. Imports use the frontend source alias. The shared Tea Room drawing was extracted from `AromaCircle.tsx` into `wheels/designs/TeaRoom/wheel/TeaRoom.tsx`. Shared event handling was split from the same component into `wheels/interaction`. Glazed Cup retains its historical Minimalist implementation.

```text
@/design-system/organisms/AromaCircle/Citrus → @/design-system/wheels/designs/Citrus/wheel/Citrus
@/design-system/profile/styles/citrus → @/design-system/wheels/designs/Citrus/profile
@/design-system/profile/projection/citrusSegments → @/design-system/wheels/designs/Citrus/profile/citrusSegments
@/design-system/profile/projection/citrusSurface → @/design-system/wheels/designs/Citrus/profile/citrusSurface
@/design-system/organisms/AromaCircle/Flowing → @/design-system/wheels/designs/GlazedCup/Flowing
@/design-system/organisms/AromaCircle/Minimalist → @/design-system/wheels/designs/GlazedCup/Minimalist
@/design-system/profile/glaze → @/design-system/wheels/designs/GlazedCup/profile
@/design-system/organisms/AromaCircle/CloudyMountains → @/design-system/wheels/designs/CloudyMountains/wheel/CloudyMountains
@/design-system/profile/styles/shino → @/design-system/wheels/designs/Shino/profile
@/design-system/organisms/AromaCircle/Illustrated/Petals → @/design-system/wheels/designs/LotusFolio/wheel/Petals
@/design-system/organisms/AromaCircle/Illustrated/Currents → @/design-system/wheels/designs/InkCurrents/wheel/Currents
@/design-system/organisms/AromaCircle/Illustrated/Mountain → @/design-system/wheels/designs/MountainFan/wheel/Mountain
@/design-system/organisms/AromaCircle/Illustrated/Ripple → @/design-system/wheels/designs/RipplePools/wheel
@/design-system/profile/styles/ripple → @/design-system/wheels/designs/RipplePools/profile
@/design-system/profile/styles/watercolor → @/design-system/wheels/designs/InkCurrents/profile/watercolor
@/design-system/profile/styles/watercolor.test → @/design-system/wheels/designs/InkCurrents/profile/watercolor.test
@/design-system/organisms/AromaCircle/useIntensity → @/design-system/wheels/interaction/useIntensity
@/design-system/organisms/AromaCircle/categories/useWheelFocus → @/design-system/wheels/interaction/useWheelFocus
@/design-system/organisms/AromaCircle/Illustrated → @/design-system/wheels/rendering/Illustrated
@/design-system/organisms/AromaCircle/ChoiceRing → @/design-system/wheels/rendering/ChoiceRing
@/design-system/organisms/AromaCircle/Shino → @/design-system/wheels/designs/Shino/wheel/Shino
```
