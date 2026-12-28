# Design for Minimalist · Flowing hues

## Context

See the [proposal](proposal.md) and the [catalog](specs/wheel-catalog/spec.md), [wheel](specs/tasting-wheel/spec.md) and [layout](specs/aroma-tasting-layout/spec.md) requirements. The approved story is **10 · Confluence · Flowing hues**, export `J`, ID `pages-prototypes-glaze--j`. The user selected “10 is good” after approving the smaller fruit selection and requesting softer transitions.

The study lives in the working files of `/Users/Andrii/Code/Pet/tea-taster` on `main` at `a02b5ed`. The Git revision alone omits these untracked files. [Open the temporary study](http://127.0.0.1:6024/?path=/story/pages-prototypes-glaze--j&panel=false) while it is available. The following captures and [ordered trilingual vocabulary and palette](references/vocabulary.json) travel with this change.

| Captured state | Desktop, 1440 × 900 | Phone, 390 × 844 |
| --- | --- | --- |
| Empty infusion, English | [Swirl](references/desktop/empty-en.png) | [Swirl](references/phone/empty-en.png) |
| Three picks, Ukrainian | [Overview](references/desktop/pool-ua.png) | [Overview](references/phone/pool-ua.png) |
| Sweet blossoms, English | [Detail](references/desktop/floral-en.png) | [Detail](references/phone/floral-en.png) |
| Sweet blossoms, Czech | [Detail](references/desktop/floral-cs.png) | [Detail](references/phone/floral-cs.png) |

These are full-page Storybook captures. The two open-group phone images extend to 1051 px to show every row. The production workspace keeps the page fitted and scrolls the panel internally.

The separate `select-versioned-tasting-wheels` change is archived at `6328e17` on `codex/parallel-integration-wheel-d28`. It bootstraps a flat Minimalist with 144 leaves and artwork version 1. This checkout lacks that baseline. Reconcile against its integrated contracts first. The additional `manage-wheel-availability` work owns visibility and filtered offers. Its presence is optional for this design.

## Goals / Non-Goals

- **Design boundary.** Reproduce the selected wheel, family browser, label hierarchy and inspection states. Keep the existing product shell, details, controls, chips, intensity gestures, save flow and review panels. The demonstration tea, infusion navigation and page layout are sample context.
- **Recording boundary.** Preserve individual aroma observations. The study also shows “+ Whole family” and subgroup add actions. Omit those actions in production because saves, matching, filtering and intensity refer to leaf IDs. Opening a group never expands into a batch of picks.
- **Release boundary.** Keep T room untouched. There is no permission from Tea Room recorded here. This change confers no rights, enables no offers and authorizes no release. Keep the independent design sources identifiable for the separate rights review.

## Decisions

### Publish one new version under the existing identity

Use the wheels feature in the existing Django `tea` app. Keep the original seed and its migration reproducible. After the 144-aroma bootstrap, publish a successor under key `minimal`, style `minimalist`, artwork version **2**. This avoids a second gallery entry and protects v1 drafts. The user-facing title stays Minimalist. Story number 10 is a design reference.

The attachment records labels in `en`, `ua`, `cs` order. Use `brief` for the published family caption. The long `name` documents the study wording. Each aroma's `seed` is the existing key verified against `backend/tea/seed/minimalist.json` at `6328e17`. Resolve it to the existing aroma UUID. Never key by translated text or renumber the surviving fruit seeds. Keep edition-specific labels on memberships. Use ordered `WheelFamily.parent` relationships for subgroups and `FamilyAroma` for their choices. Use dedicated category rows wherever reuse would change another wheel's membership or colors. Preserve family pigment and subgroup tint in the snapshot. Freeze the deep accent pairing in the artwork revision, with deterministic color derivation for later editorial palettes. Historical snapshots remain the source of truth.

Publish in a single transaction using the existing lock order, Head then Wheel. Recheck the expected current version and compare both the published and editable compositions to the original stock seed, including labels, aliases, colors, order and membership. Serialize related edits before comparing. A prior completed publication is a no-op, even after subsequent edits. Report custom state for manual reconciliation and leave it intact. Validate the entire hierarchy, language coverage and unique IDs before moving the current pointer. Failure rolls back all writes. Preserve the existing staff permissions, default, availability and unrelated heads. No new public write operation.

### Match artwork at every entry point

The existing version checks in `wheels/validators.py`, wheel eligibility, frontend `profile/styles/{catalog,appearance}.ts` and wheel validation accept the first artwork only. Admit the new combination specifically. Carry the artwork identity to the renderer and preview. Preserve the exact v1 dispatch, including legacy records with absent edition data. Unsupported combinations show the existing unavailable state. Counting leaves or testing English captions would break after editorial changes.

The public serializer and `features/sharing/models/publicFields.ts` allow only `revision` and `root` for a wheel. Reserve wheel **revision 3** for this hierarchy and artwork in the integrated contract, after confirming the value remains unused. Full reads pair it with the Minimalist v2 edition. Public review resolves the same drawing from revision 3 and the supplied tree alone. Keep revisions 1 and 2 working. Reject inconsistent metadata, keep unknown revisions unsupported and avoid any private lookup. Repeat publication must retain this pairing. Do not expose edition, options, IDs of private wheel versions or account data on public reads.

Use existing v2 operation aliases in each feature's `types/` and explicit service return types. Follow discovered relations for private reads. Keep generated schema and runtime validators paired. Verify the following with independent fixtures and strict real requests in `npm run api:verify`.

| Operation under /api/v2/ | Consumer and evidence |
| --- | --- |
| GET `wheels/current/`, GET `wheels/{id}/` | Start, options and resume. Check v2 as default and alternative, pinned v1, new hierarchy and invalid versions. |
| POST `tastings/` | Save and replay. Check 201 then 200, preserved strengths, foreign and category ID rejection, pre-update drafts and owner isolation. |
| GET `tastings/{id}/` | Owner review. Check pinned content before and after the successor, including old fruit picks. |
| GET `public/tastings/{token}/` | Anonymous review. Check only allowed fields, no private reads, correct drawing, localized filtering and revoked access. |

### Draw the approved wheel from its publication

Extend the design system's `AromaCircle` alongside the original Minimalist implementation. Reuse `ArcLabel`, the shared choice, focus and intensity behavior, the existing panel primitives, theme and typography. Keep the paper surrounding the wheel. The glaze supplies its own surface. Use semantic tokens for interface states and versioned colors for the artwork.

| Geometry in a centered 1000-unit square | Wide | Compact, wheel width ≤ 580 px |
| --- | --- | --- |
| Well radius / subgroup outer radius / rim | 127 / 254 / 414 | 170 / 390 / 390 |
| Family band radii | 418–488 | 396–488 |
| Clear margin per family edge | 1.05° | 1.30° |
| Subgroup angular weight | Greater of 2.45 and leaf count | 1 |
| Subgroup pigment blur, SVG units | 1.45 | 2.05 |

- Center Floral at noon. Allocate the remaining angle after margins in proportion to subgroup weights. Divide each subgroup evenly among its leaves. Share the **wide** leaf midpoints with both projections. The existing uniform step alone cannot represent these positions. Compact spacing changes only the presentation. Keep all other editions' coordinate calculations intact.
- Shape the cup with layered pigment, a pale circular reflection 7.4% of the way from well to rim, and a continuous still pool. The 16 white lines bend at this reflection, then taper with the ink. Use one smooth, repeatable edge shared by both neighboring washes at each of the 28 internal boundaries. Feather only this layer. Keep margins, text, markers, keyboard focus and sector targets independent of the pigment paths.
- Use the reference tints, warm white and charcoal. The rim starts with 36% deep pigment mixed into the family color, reduced in two-point steps until dark lettering reaches the study's 4.85 contrast target. Compare the finished gradients and active text at actual sizes. Keep the illustration decorative and inert. Scope SVG IDs per instance, cache the static surface by geometry and palette, and avoid recomputing it on hover or pick. If effects fail, retain the colored hierarchy and interactive text.
- Start at All families. A new family opens its first subgroup. Reopening the same family restores its previous subgroup. An explicit subgroup opens directly. Wide detail shows its aromas in the well. Compact detail shows the two names and places the choices below. A leaf toggles once and opens its group. A repeated active header, repeated subgroup, All families or Escape restores the swirl. Honor the existing strength editor's cancellation first. Empty, tracked, untracked, pending and read-only views retain their product rules.

### Boundaries and frontend review

| Decision | Owner and rationale |
| --- | --- |
| Readability | Separate pure geometry, paint, text and interaction in the design system. Use named typed inputs for the selected edition and inspected IDs. |
| Predictability | Derive highlights from the existing controlled selections and current filter. Store only transient inspection locally. Reconcile it by identity on resize or language change, and clear stale focus on edition change. |
| Cohesion | Keep the renderer, family browser, CSS Modules, tests and typed stories with their shared owners. Respect the seven-file folder limit. Tasting and review compose them after shared coverage passes. |
| Coupling | The shared wheel model owns canonical angles. Profile, preview and review consume that model. Keep network calls, persistence and permissions out of the drawing. No production import from Storybook. |
| TypeScript | Follow Frontend Fundamentals then Google TypeScript Style. Narrow unknown responses, use read-only inputs and explicit callbacks, review exports, effects, cleanup, casts and suppressions. Effects handle focus and measurement only where needed. |

### Prototype handoff

Under `frontend/stories/MinimalistPrototype/color/glaze/`, `GlazePrototype.stories.tsx` contains export J. Its Flowing branch and `guide/flow.ts` are specific to this treatment. `guide/{Guide.tsx,layout.ts}`, `{Bowl.tsx,Rim.tsx,WhiteGlaze.tsx,surface.ts}`, `../preview/{botanical.ts,ColorStudy.tsx}`, `../{Common.tsx,Spectrum.tsx,tones.ts,Color.module.css}` and the parent study's model, elements and styles have shared consumers. The vocabulary and study host in `frontend/stories/IndependentWheelPrototype/` also serve Tea Garden and Porcelain. Check references and uncommitted changes before any cleanup.

Propose leaves the temporary catalog intact. During Apply keep J available for side-by-side comparison until permanent typed stories cover the wheel, family browser, gallery thumbnail, live workspace, owner and anonymous review. Retire only confirmed disposable exports and files, keep shared studies and recheck the catalog. Record evidence and any deferred cleanup.

## Risks / Trade-offs

- **Old readers reject revision 3** → Make support available before publication. Exercise upgrade, cached drafts, unsupported versions and recovery first.
- **Dense typography or reduced contrast** → Check long Czech and Ukrainian labels, selected marks, zoom, keyboard paths and phone access in addition to automated accessibility tests.
- **Rendering cost** → Compare cold start and interaction with the existing gateway journey. Coordinate with `deploy-lightsail-neon` on its performance evidence and `harden-production-deployment` on repeatable seeding. Leave their deployment scripts intact.

## Migration Plan

1. Integrate and verify the prerequisite baseline. Coordinate the next migration number with availability work. Prove readers support both editions against frozen fixtures before switching the stock publication.
2. Exercise an empty database, a populated stock installation, local edits, repeat runs, concurrent publication and forced failure. Verify the retained 144-aroma wheel and the new 136-aroma publication independently.
3. For rollback, restore the previous current publication and editable membership links under the same locks after checking for intervening edits. Keep the new snapshots, aroma identities and both readers for any drafts or results already created. No production operation is part of this proposal.
