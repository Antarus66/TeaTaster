# Painted Citrus implementation design

## Context

The selected wheel is **A · Painted Citrus**, `pages-prototypes-painted-wheel--e` in `frontend/stories/PaintedWheelPrototype/`. The desktop, selected and phone images below record the decision independently of the local Storybook server. The Full wheel approval covers the face, visual hierarchy, inspection and selection states. The companion views use the selected **01 · Orange peel** pair below. Sample tea details and the prototype page layout remain illustrative.

[Desktop](references/desktop.png) · [Lemon selected](references/selected.png) · [Phone in Ukrainian](references/phone.png) · [Ordered vocabulary](references/vocabulary.json)

At `1882046`, the catalog supports versioned wheels, a free default, administrative visibility and a picking flag. This checkout also contains the pending plan for `add-flowing-hues-wheel`. Its implementation at `6a1f5bb` already handles a three-level hierarchy, revision 3 and a family browser. Integrate and verify that baseline before touching its common code. Its deltas scope the old printed overview, curved subgroup labels, dashed rim and deep grain to their legacy artwork. Applying Citrus against the earlier unscoped requirements would conflict with them.

## Goals / Non-Goals

Preserve the user’s selected Full wheel and maintain compatibility with the production shell, appearance resolver, historical records and three synchronized views. Preserve the Quiet and Painted collections, including Quiet Citrus. Keep the approved Orange peel pair available for comparison until the production views are verified. The prototypes are local visual references only.

Implement all three Citrus views together using the existing workspace. Keep Storybook code and fixture data out of the application bundle. No change to entitlements, default, monetization, production flags, legal permission or rollout is authorized. Citrus is a free choice in the existing picker.

## Decisions

### A distinct identity with shared aroma IDs

Reserve the pair `key=citrus`, `style=citrus` with name Citrus, artwork version 1 and a dedicated wheel revision **5**. The parallel Cloudy Mountains work reserves revision 4. Use the independent Citrus identity so anonymous readers can distinguish both editions. The edition identity matters because the same 136 leaves can yield different drawings. Reusing the Minimalist key or inferring appearance from a count would change how historical tastings reopen.

Django `tea.features.wheels` owns the explicit metadata checks in types, validators, models, snapshots and publication. Check Citrus before any broad v1 rule, including on the client. Private reads require matching edition and revision. Gallery options resolve by the full edition descriptor. Public results resolve from revision and tree alone, preserving `features/sharing/models/publicFields.ts`. Preserve revisions 1–3, legacy absence of edition data, and existing error and recovery paths. Reject unsupported cross-pairings.

Initialize via the existing wheel publisher and a frozen independent seed. Use `seed` for identity resolution against the verified seed-to-UUID map, never translated names or array positions. Use the existing aroma identities, with separate family and subgroup records wherever shared edits would affect another edition. Preserve family pigments, subgroup tints, deep emphasis, order and localized labels. Use an atomic operation with Head locked before Wheel. Verify membership, all translations and uniqueness before moving the current pointer. Abort on collisions or missing mappings. A successful bootstrap is idempotent and preserves staff changes.

The first publication makes Citrus available without a subscription. The catalog uses the same visibility and picker rules as other free editions. Preserve the current default and all existing visibility choices. Repeated initialization respects an administrator who withdrew Citrus. Only the established authorized admin operation can change availability or the default. Keep the picker flag independent of authorization.

### The print and browser

| Element | Approved treatment |
| --- | --- |
| Drawing | Centered 988-unit square, radius 484. Pale warm paper with locally bundled decorative fruit, soft perimeter and fine grain. |
| Wide | At fitted diameter above 620 CSS pixels, reserve radius 131 for the illustration. Subgroup names run out to 254, the family band ends at 312 and choices reach 484. |
| Compact | Up to 620 pixels, keep the center clear to 187 and subgroup labels visible to 408. Families occupy the outer band. List every underlying choice in the companion browser. |
| Angles | Anchor family index 2 at noon. Use a total margin of 1.6 degrees per family on wide wheels and 2 degrees on compact wheels. Allocate remaining angle by subgroup weight, the greater of 2.45 and leaf count on wide wheels and one on compact wheels. Divide each subgroup evenly among its leaves. |
| Pigment | Family wash 0.48 in the choice band, neutral family band, subgroup tint 0.17, 0.45 degree paper separation, hairline family boundary at 0.37 opacity. Use the pinned ranges and preserve the darker selected accent and dot. |
| Type | Shared heading serif on uppercase family arcs, upright on both halves. Split long two-word captions with a real space in the accessible name. Use the wheel font on radial subgroups and choices. |
| Interaction | Inspection changes the browser, never the pick set. Keep the existing intensity gesture, focus and target handling, chip removal, per-infusion assignment and read-only review behavior. |

The selected illustration is a generated digital study inspired by [Kubo Shunman’s Oranges and Dried Persimmons](https://www.metmuseum.org/art/collection/search/54727). Its source is tile 3, the first square of the middle row in the local Painted study sheet. Keep provenance with the approved single image. Prepare only that image for the design system. Avoid shipping the nine-image sheet, requests to the museum or imports from Storybook. Put the picture and paper below an independent hit and text layer. Preserve the controls if the image fails.

### Orange peel in both projections

The original IDs below identify the studies previously reviewed under `frontend/stories/CitrusPrototype/`. The [permanent comparison stories](../../../../frontend/stories/profile/CitrusProjections.stories.tsx) render the production profile model, projection, tracing panel and camera. The [printed base](../../../../frontend/src/design-system/organisms/AromaCircle/Citrus/Plate.tsx) and [paint](../../../../frontend/src/design-system/profile/styles/citrus/index.ts) share [artwork 1 pigments](../../../../frontend/src/design-system/organisms/AromaCircle/Citrus/print/ink.ts).

| View | Reference and treatment |
| --- | --- |
| Taste profile | `pages-prototypes-citrus--a` · Top-down print with five fine strength rings and a small fruit illustration inside the first ring. Keep the family washes around the rim. Draw each observation as its own filled citrus segment. Keep the fruit and the five guides behind the translucent fills. Omit the line around the infusion, individual segment strokes and internal veins. |
| Taste evolution 3D | `pages-prototypes-citrus--a-tower` · Tilt the same paper base. Raise each segment to its numbered height. One fine mesh joins the tips of every leaf around each layer and spans consecutive populated infusions. Show the original family color at each measured point. Leaders and infusion numbers follow the camera. |

The flat view keeps the approved two-sided fills. The 3D overview joins their measured tips with the existing smooth wheel contour. Match points at the same angle around neighboring contours, including every measured bearing. Heights advance uniformly and radii ease between contours. This creates a single gridded surface across changing sets of aromas. Family tints taper where a note appears or disappears. The surface adds no readings or hit targets.

Selecting one infusion shows its perimeter. Selecting an aroma isolates the mesh along its own segment edges, with a trace only between consecutive readings of that aroma. A missing infusion interrupts the whole surface. See `templates-citrus--changing-aromas`, `templates-citrus--individual-segments` and `templates-citrus--segment-mesh`.

**Measurements.** Resolve leaf IDs against the complete wide Citrus layout before filtering. The compact wheel changes how choices are found, so using its equally spaced subgroups would move the measurements. Preserve each wide midpoint and use one fifth of the maximum radius per strength level. For an unset strength, draw at level four and retain the absence of a rating everywhere else. In 3D use the actual infusion number minus one times the common vertical step. Never collapse gaps by indexing only visible layers. An individual trace joins consecutive observations of that aroma only. Keep the current behavior for untracked, empty, single-point and coincident data.

**Color and scale.** Use the [six-infusion fixture](../../../../frontend/stories/profile/CitrusProjections.stories.tsx) to match the progression from sage through amber to persimmon. Keep the layer wash separate from the pinned pigment of each aroma. For other lengths derive the wash from the original sequence before filtering so a trace cannot recolor a layer. Fit the scene with the existing camera. The fixture's six layers, 208-unit maximum radius and 85-unit height step are comparison values, not limits on a tasting.

**Inspection.** Keep one selection and panel tab across projections. The selector, trace row and individual cells must work at phone size even when multiple tips coincide. Leave Names and Infusions independently switchable in 3D. Support pointer and keyboard rotation, zoom and reset without an incidental pick. Preserve reversible transitions, reduced motion, localized empty and unavailable states, and a readable table if the drawing fails. Reuse the same illustration below the points so the fruit cannot hide a low strength or capture a hit.

**Comparison case.** The selected mockup contains 33 occurrences across 10 aromas. Trace Mandarin through infusions 2, 3 and 4 at strengths 5, 4 and 2. Compare the unset Wet stone in infusion 5 with an explicit four. Include a separate gap case and a long tasting so the example never defines the range of supported input.

### Shared implementation and consumers

- **Readability** — Keep the pinned tree layout in `src/shared/models/wheel/`. Use an explicit Citrus geometry definition. Flowing hues uses different margins. Share the weighting calculation only if its existing output stays identical.
- **Predictability** — Pass a typed edition and validated tree through `ProfileWorkspace`. Derive positions from the complete wide wheel for both projections, independent of filters or translated captions. Keep inspected groups separate from recorded choices. No writes on view changes.
- **Cohesion** — The design system owns `AromaCircle`, family browser, appearance resolver, gallery preview, local print, Orange peel layers and matching stories. Use its tokens, controls and localized labels before composing the live or saved routes. Add a scoped visual variant if needed. No global legacy typography changes.
- **Coupling** — Reuse selection events, intensity, panel and camera contracts. Keep live draft effects in tasting, read-only mapping in review and public filtering in sharing. Use narrowed TypeScript unions, explicit service outputs and feature-owned response aliases. No new service, flag or persistent prototype state.

### Contract verification

Keep existing routes and content types. Maintain runtime validation and independently constructed fixtures for each row. Follow discovered relations in clients. Exercise these cases through strict `npm run api:verify` on an isolated development stack after generation and again at sign-off.

| Operation under /api/v2/ | Consumer and evidence |
| --- | --- |
| GET wheels/current/ and GET wheels/{id}/ | Tasting `CurrentWheelV2Response`, `PinnedWheelV2Response` and envelopes. Check the hidden entry, local enabled alternative and local default, both media, historical lookups, 404 and unsupported combinations. |
| POST tastings/ | Tasting `SaveBody` and `ReceiptResponse`. Save an exact pinned edition, retry with the same key, reject foreign leaves and group IDs, verify a missing strength survives. |
| GET tastings/{id}/ | Review `DetailResponse`. Check owner isolation, score preservation, republishing, a changed default and older editions. |
| GET public/tastings/{token}/ | Sharing `PublicResponse`. Verify only revision and root on the wheel, correct artwork with no private IDs or entitlements, and unavailable or revoked links. |

## Risks / Trade-offs

- A compact list adds a step to reach individual aromas. Keep the corresponding group visible, return focus when closing and preserve independent access to the selected chips.
- Dense washes can overlap and the rim text can be small on a phone. Keep zoom, individual table cells and localized selection summaries available. Check both projections with long and sparse data before any offer.
- Printed captions differ from the legacy wheel. Compare each language against the approved Citrus examples and keep legacy visual baselines unchanged.

## Migration Plan

1. Confirm the integrated Flowing hues baseline and agree on the edition, seed map and revision. Serialize migrations, appearance dispatch and generated client changes.
2. Build the publisher and design system against independent fixtures in parallel. Verify fresh install, populated upgrades, custom catalogs, collision rollback and retry. Wire consumers only after shared controls and contract verification pass.
3. Check the Full wheel, Orange peel profile and Orange peel 3D together in the local catalog and gateway. Compare live, restored, owner and public readings. Check the initial free offer and confirm the current default and flag remain unchanged. Production release is separate.
4. To withdraw the offer, select an existing enabled default if necessary, hide Citrus and retain its pinned readers, artwork, translations and versions. Do not delete historical records or roll back to a reader that cannot display a recorded Citrus edition.
