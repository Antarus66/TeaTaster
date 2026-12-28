# Cloudy Mountains design

## Context

The [proposal](proposal.md) targets the catalog on `main` at `e145240`. It includes the archived versioned wheel, availability and Flowing hues changes. This checkout at `1882046` has the selected study and an earlier local Flowing hues plan. Apply against the integrated base. Do not replay the older plan or replace the current catalog specs with that checkout’s copies.

### Selected visual reference

**Pages / Prototypes / Cloudy Mountains → B · Morning mist**. Export `B`, ID `pages-prototypes-cloudy-mountains--b`, finish `morning`. The final selection combines A · Quiet’s family and subgroup palette with B · Morning mist’s picture size, mask, spacing and typography. This is the first proposed artwork for the free Cloudy Mountains edition. The user selected the wheel alone. The following captures show the study’s surrounding list for interaction context. Compare the circular artwork at equal diameter.

| Reference | All families | Fresh fruit → Citrus → Lemon |
| --- | --- | --- |
| Desktop, English, 1440 × 900 | [Overview](references/desktop-en.png) | [Selected](references/desktop-en-lemon.png) |
| Phone, Ukrainian, 390 × 844 | [Overview](references/phone-ua.png) | [Selected](references/phone-ua-lemon.png) |

These are full-page captures. The phone study extends to 981 and 1135 px respectively. Production keeps its fitted viewport and scrolls the existing panel. The sample starts on infusion 2 with Orchid, Peach and Light honey selected. The study simulates picks in memory. Intensity, real drafts, saving, profiles and review require production tests.

The selected story passed the Fresh fruit → Citrus → Lemon, removal and Escape sequence in English, Ukrainian and Czech at both sizes. All 136 seed keys, their order, all three sets of captions and the family and subgroup pigments matched the integrated stock data. The following angles were measured from the detailed study, clockwise from noon. Use them as independent comparison points in the wheel and both projections.

| Floral center | Orchid | Lemon | Peach | Light honey |
| --- | --- | --- | --- | --- |
| 0° | 5.893550° | 19.280649° | 34.486006° | 73.076771° |

The selected study is local to `/Users/Andrii/.codex/worktrees/a59a/tea-taster` at `1882046`. In `frontend/stories/QuietWheelPrototype/Mountains/`, the selected export lives in `CloudyMountainsPrototype.stories.tsx`, its painted center in `Landscape.tsx` and its source in `paintings.png`. The two drawings share `prints.ts`, the parent model, Dial, Study and styles. The selected story passed the desktop and phone interaction checks before and after the other candidates were retired.

**Source illustration.** Reuse the AI-generated painting in the center cell of the original Painted wheel sheet, SHA-256 `f3eb3c1afb265230fddb4d2626043957608a886bdacae70518a246280fa2798c`. This matches the linked Minimalist circle study at `frontend/stories/PaintedWheelPrototype/print/paintings.png` in the source worktree `eefa`. The verified local sheet is 1254 × 1254 pixels. The selected square starts at (420, 420) and measures 414 × 414 pixels. Carry that exact square into an owned local design-system asset before retiring the study. An integration checkout without the study needs the verified sheet from the source checkout. Keep the references for visual comparison.

**Cleanup boundary.** After production parity, retire only export B and its exclusive story, landscape layer and temporary sheet copy. Remove the `morning` settings and unused branches while retaining shared settings and imports required by the original Quiet wheel. Keep the original Quiet and Painted studies, the shared PaperWheelPrototype and IndependentWheelPrototype dependencies, Tea Garden and Porcelain. Recheck references in the source checkout before removal.

## Goals / Non-Goals

**Goals.** Give an independent free publication the approved paper drawing, consistent coordinates across views and reliable historical rendering. Reuse the stock hierarchy and the existing interaction model.

**Non-goals.** No new page, list, wheel picker flow, premium sample, flag, payment mechanism, new aroma values or change to the default. Keep the existing artwork and saved records for all other wheels. Use the existing project painting as decoration. No external scan, Tea Room asset or change to permissions is needed.

## Decisions

### 1. Give the publication an unambiguous identity

Use the proposed key and free style `cloudy-mountains`, name **Cloudy Mountains**, artwork version **1** and wheel revision **4**. Verify revision 4 is still unallocated on the integration base. Revision is the drawing and tree contract. The database generates each publication ID independently. Reusing the Glazed Cup key would turn an independent choice into a replacement. Sharing revision 3 would make the two identical trees indistinguishable to anonymous viewers.

| Input | Resolution |
| --- | --- |
| Current alternative or administrator row | Match key, style and artwork version together. No revision is supplied on a descriptor. |
| Full publication or draft | Require the exact edition tuple and revision 4. Pin the version ID and original tree. |
| Anonymous review | Resolve revision 4 from the permitted `revision` and `root` alone. Never fetch the current wheel to identify the artwork. |
| Existing versions | Keep the current revision 1–2 and revision 3 rules, including original Minimalist, Tea Room, Lotus folio and Glazed Cup. |

Check the reserved style and key **before** the permissive artwork-1 branch in Django and TypeScript. Reject wrong pairings, premium publication, missing private identifiers, unknown revisions or malformed nodes through existing validation and recovery. Avoid interpreting bad input as another edition. Both three-level trees require nonempty, ordered families and subgroups, unique leaf identities, full English, Ukrainian and Czech labels and no inner rings.

### 2. Share identities and freeze a separate tree

`tea.features.wheels` owns the free style, model choices migration, validators, seed reconciliation and publication. Run from `seed_wheel` after the existing stock update. Under the existing atomic Head → Wheel lock order, recheck the key and canonical memberships. Reuse the approved 60 family and subgroup records and 136 aroma links with their aliases. Create only the new wheel, its ordered `WheelFamily` links and a publication through `publish_wheel`. Verify its frozen tree against the stock reference. Never alias the other wheel’s mutable current pointer or duplicate shared `FamilyAroma` rows.

Use the stock seed definitions and the existing membership checks. The study vocabulary matches `openspec/changes/archive/2026-12-28-add-flowing-hues-wheel/references/vocabulary.json` on the integration base, SHA-256 `920d7efb255270e1aa1e5ed8ab01028d5bb36d206a7ba399ba45f37a2816c3c9`. Its sample seed strings locate entries for comparison. Persist catalog UUIDs. Use pinned captions and colors in production.

Repeat setup preserves existing publications, draft memberships, hidden choices and the valid administrator default. Detect a conflicting key or changed source relations before first publication. Skip that addition with an actionable diagnostic and retain all local edits. Roll back partial writes on failure. Existing shared catalog edits still require explicit publication per wheel. Keep administrative authorization, CSRF, default validation, environment exclusions and visibility checks in their current services.

### 3. Draw the selected face in the design system

Start in `frontend/src/shared/models/wheel/` with one typed drawing discriminator and pure layout. Share family ordering and subdivision math with Flowing hues where appropriate. Its 580 px cutover, spacing, glaze and center detail stay specific to that drawing. Cloudy Mountains uses the **measured square width**. Never infer the layout from the device name.

| Geometry in the 988 × 988 view box, centered at zero | Detailed, over 620 CSS px | Compact, through 620 CSS px |
| --- | --- | --- |
| Paper well radius | 126 | 166 |
| Subgroup band | 126–257 | 166–408 |
| Aroma band | 258–425, labels end at 414 | Individual choices in the existing browser |
| Curved family headers | 426–484 | 408–484 |
| Margin per family, divided between both edges | 1.6° | 2° |
| Subgroup weight | Greater of 2.45 and aroma count | 1 |

- Center the third stock family, Floral, at noon. Work clockwise in publication order. Distribute the angle left after margins by subgroup weight, then divide each group equally among its leaves. Use upright curved headings and readable radial text. Nominal family, group and leaf sizes are 21.5, 15.65 and 16 view units on wide wheels, and 32 and 29 for compact headings and groups. Use the existing sans serif wheel lettering. On compact faces, compare 16 units per caption character with the available arc length after the 1° inset and 18 units of padding. Use size 28 for tight captions and place two-word names such as Dried fruit on two arcs 32 units apart where needed. Keep a space between the words in the accessible name.
- Paint the selected landscape **once** behind the center. Set the image half-width to 1.25 times the well radius and opacity to 0.91. Mask it at full strength through 0.60 well radii, 0.84 at 0.78 radii and zero at 1.23 radii. Let the edges dissolve into the inner paper. Keep the entire label field free of a second landscape or sepia overlay. The image stays fixed during inspection, has no hit area and is hidden from assistive technology. A missing image leaves the paper and controls usable.
- Blend each published family pigment 28% toward `#9eb3b7` in RGB for the visible wash. Increase radial opacity from 0.17 at the well through 0.70 at 63% of the wheel radius to 1 at the rim. Layer at 0.58, adding 0.11 on inspection. Leave a 0.16° paper gap between families. Use 0.08 family and 0.06 subgroup overlays. Fine internal rules on the detailed wheel stop before the rim. Keep selection chips and data colors unchanged.
- Use the reference’s dark family cap with light type, a 0.78 subgroup wash and bold heading on inspection. Take the stock cap shades from the archived vocabulary’s `deep` values, matched to stable stock identity. Keep a contrast-checked shade for custom families. A picked leaf has a 0.68 pigment wash, bold dark type and an outer dot. Compact groups with visible picks get an inner dot. Keep active focus visible independently. Use the existing semantic theme for controls and paper. Keep illustration values local to the versioned artwork.

Extend `AromaCircle`, the shared inspection provider and `FamilyBrowser` before connecting screens. Use existing arc labels, controls, focus styling and typed pick/intensity callbacks. Opening a family or subgroup reveals the existing companion choices. Escape or All families restores overview and reachable focus. Leaf activation updates the current occurrence once. Preserve the existing hold, keyboard intensity and cancel behavior. Omit write callbacks in review. Miniatures and projected artwork remain inert.

### 4. Use the same drawing throughout existing screens

The current gallery assumes three free tiles. Let square cards wrap within its free section, retaining phone rows, dialog scrolling, keyboard order, focus return and premium separation. Use a miniature of the same Morning mist face in `StyleGallery` and `WheelAvailability`. Keep a single softly fading landscape, even at thumbnail size. Keep the existing fixed-example hover sequence, static phone and reduced motion behavior. Keep the `tasting_styles` decision limited to the picker. Home draws the actual default. A hidden or replaced edition remains usable in pinned work.

Resolve the publication once per workspace. Preserve compatible picks by ID, including strength, assigned infusions, tracking and active view. Reuse existing handling for genuinely incompatible picks. Keep the same pin across reload, retry, owner review and public review. On narrow screens retain individual choices through the existing browser. Avoid a dependency on the study’s scrolling page or simulated state.

Use the **detailed** leaf midpoints for Taste profile and Taste evolution 3D at every size. Extend the existing projection appearance and geometry contract beyond its Flowing boolean. Use the new face wherever the wheel is drawn and keep existing measurements, contours, table, camera and transition behavior. The landscape has no values, hit areas or invented points. The existing profile views remain the production reference for everything outside the wheel.

### 5. Verify the shared interfaces before wiring pages

- **Readability.** Name the edition check and compact calculation once. Keep drawing-specific constants beside the layout.
- **Predictability.** Derive layout from pinned data. Inspection is local. Only explicit recording events reach draft mutations.
- **Cohesion.** Keep artwork and permanent typed stories beside their design-system owner. Keep localized stock copy with the existing three locales. Organize new files by responsibility within the seven-file rule.
- **Coupling.** Screens pass the existing tree, selection, mode and callbacks. Only feature services perform navigation and saves. No production imports from stories, archived files or screenshots.
- **TypeScript.** Use a narrowed drawing union, readonly inputs, typed layouts and exhaustive renderer maps. Preserve private and public types separately, with explicit service outputs. Check strict types, imports and effects after Frontend Fundamentals review.

Use the existing feature aliases for `CurrentWheelEnvelope`, `PinnedWheelEnvelope`, `SaveBody`, `ReceiptEnvelope`, `DetailEnvelope` and `PublicEnvelope`. Keep the navigation relations and runtime validation at shared HTTP, then validate edition, tree and public fields at the existing domain boundaries. Retain owner and draft checks before acknowledging the original pending revision. Verify independently authored good and malformed examples, generated schema and validator parity, and strict real HTTP for all five [operations](proposal.md#impact). Include creation, exact replay, conflict, private detail and a public grant followed by revocation.

## Risks / Trade-offs

- **Older clients reject an unfamiliar alternative even with the picker off** → Verify compatible readers before the seed can advertise revision 4. Exercise cached drafts and the deployment transition.
- **Shared catalog edits can change future compositions** → Validate source memberships at setup and compare historical reads after separate publication. Never rebuild a result from live relations.
- **Small translated sectors and duplicate actions** → Test the two sides of the width boundary, visible focus, touch, reduced motion and long captions. Compare the wheel region separately from the study page.

## Migration Plan

1. Confirm the integrated prerequisites, unused identifier and baseline tests. Agree the tuple, fixtures and contract checks before separate backend and design-system work.
2. Add the choice migration and compatible readers together. Verify clean and upgraded catalogs on an isolated candidate before normal setup advertises the free choice. Keep the existing defaults and release gates.
3. For rollback, choose another enabled free default first if an administrator has since selected Cloudy Mountains. Hide the new offer and keep revision-4 readers, memberships and publications available to pinned drafts and results. Do not roll back to an incompatible reader after records exist.

Permanent coverage belongs beside AromaCircle, FamilyBrowser, StyleGallery, WheelAvailability, profile scenes, Home, live tasting and review. Compare those typed stories to all four Morning mist captures, run the combined checks in [tasks](tasks.md) and retire the exclusive prototype last.
