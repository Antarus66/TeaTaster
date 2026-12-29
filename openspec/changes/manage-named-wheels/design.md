# Design

## Context

See [the proposal](proposal.md) for scope. This change uses the combined result of four earlier changes. In order, `deduplicate-wheel-compositions` supplies two shared, versioned trees, `consolidate-wheel-frontend-architecture` supplies the typed design registry, `unify-wheel-editions` supplies nine published wheels, and `organize-wheel-design-catalog` supplies the design inventory. Apply and merge the requirements in that order before this delta. The earlier restriction tying `TeaRoom` exclusively to key `room` becomes a seed rule here. It must change in the database, publisher, validation and previews together.

The Profile shortcut already opens `/admin/tea/wheel/availability/`. Django protects and renders this document, then a Vite entry mounts the controls. The current header needs the Next router and account and draft contexts. The administration document has none of them.

## Goals / Non-Goals

**Goals.** Edit the name and assignment of any wheel by its stable identity. Share collections and rendering code across all names. Keep the nine original assignments on first setup. Preserve authorizations, historical reads, explicit switching and the way back to the site.

**Non-goals.** No new collection editor, artwork uploader, deletion action, public write endpoint, entitlement control, additional environment or rollout. The tasting picker and Storybook design library retain their approved layouts.

## Decisions

### 1. Carry the selected revision into the production page

The user selected **A + B · Named wheels**, revision 2, [Pages/Prototypes/Wheel builder · Named](http://127.0.0.1:6024/?path=/story/pages-prototypes-wheel-builder--named), story ID `pages-prototypes-wheel-builder--named`. The table keeps shared designs easy to compare. The separate creation screen makes it clear when a new identity will be created.

| Action | Desktop | Phone | Behavior |
| --- | --- | --- | --- |
| Edit | [Table next to preview](evidence/edit-1440.png) | [Preview over scrollable rows](evidence/edit-390.png) | Each row has a name, thumbnail and two selectors. Selecting or editing a row focuses its sample and name editor. Mark pending rows. Save or cancel only the active one. |
| Create | [Form beside preview](evidence/create-1440.png) | [Preview above fields](evidence/create-390.png) | New wheel starts with the selected pair and a blank name. Show the collection, derived tier and initially hidden state. Cancel restores the table. Confirmation selects the newly saved wheel. |

Preserve keyboard focus and the selected row when switching screens, scrolling or changing language. Group selectors beneath their name on a phone. Keep an incompatible selection visible when changing design, explain the problem and require a compatible selection before save. Announce loading, empty, changed, saving, saved, validation, conflict and unavailable states in English, Ukrainian and Czech. Use a single live preview and reusable lightweight thumbnails per pairing. A long list must keep all rows reachable.

The review used checkout `/Users/Andrii/Code/Pet/tea-taster` at `e08f7720d8d1c0e8c05e08b02a5944ef6ab7a602` with local changes. The [source checksums](evidence/prototype.sha256) identify the six temporary files in `frontend/stories/WheelBuilderPrototype/`. The entry is `WheelBuilderPrototype.stories.tsx`. Its exclusive dependencies are `NamedWheels.tsx`, `Controls.tsx`, `labels.ts`, `model.ts` and `builder.module.css`. The prototype uses an in-memory table, example pairings and simulated session and return behavior. It proves layout and interaction only. Keep this revision through comparison with permanent `Pages/Administration/Named wheels` stories. Check ownership and references before removing these temporary files in the final Apply task. Preserve the captures, unrelated prototypes and original artwork.

### 2. Give the wheel, design and collection separate identities

| Record | Identity | Responsibility |
| --- | --- | --- |
| Wheel | Existing primary key and immutable unique slug | Current name, design choice, protected composition reference, current publication and independent offer settings |
| Design | Registered style and artwork version | Shared renderer family, capabilities, sample and required tier |
| Composition | `TeaWheel` or `TeaRoom` | One ordered membership and a pointer to its current immutable composition revision |
| WheelVersion | Unique publication ID | Issuing wheel, frozen name and edition, tier, rendering revision, overrides and a protected reference to one composition revision |

The primary key identifies an admin row. Generate a collision-checked opaque slug for each new wheel. Reserve built-in keys, even after rename. Use the existing 100-character label validation after trimming and NFC normalization. Store a database-unique comparison value built with Unicode case folding and normalization. Keep the display spelling. Preserve existing localized stock labels until explicitly renamed. A custom name is literal across languages, including when a former name is reused. Keep historical labels frozen. Define no uniqueness constraint on design, collection or their combination. A tuple key would collapse Morning ink and Evening ink. Creating a collection for each name would duplicate membership.

Keep the two protected composition identities. Replace the former room-key check with a required binding to one of them. Separate the reference editor's current composition pointer from the mutable wheel named Tea Room. Keep `TeaWheel` at 136 outer aromas in 16 families and 44 subgroups at initialization. Keep `TeaRoom` at 120 outer, 10 taste and texture and 12 character choices. Never synthesize one from the other.

### 3. Verify pairings once and reuse them

The wheels feature owns the authoritative list of publishable design versions, compatible composition shapes, required tier and supported wire revisions. Send its choices and a catalog version to the protected page. Compare them to the single frontend registry in a contract test. Keep unsupported studies and historical-only renderers accessible in Storybook. A working thumbnail alone cannot qualify a pair.

Verify all nine initial assignments. The prototype also illustrates Ink currents, Lotus folio, Ripple pools and Mountain fan with `TeaRoom`. Test each against the reference rings, stable IDs, overlays, colors, input, 2D and 3D, locked samples, save and replay. Require at least one newly verified cross-collection assignment, using Ink currents with `TeaRoom` as the acceptance case. Offer every pair that passes. Explain exclusions and reject unsupported or forged values on the server. No pairing is consumed by use. Recheck the actual frozen structure on publication.

Assign a stable public rendering revision to each distinct rendering contract, including shape or artwork differences that affect decoding. Reuse it across names and publications of that contract. Preserve old revisions. A new revision per admin row would require deploying rendering code whenever a name is added. A membership count alone cannot identify artwork.

### 4. Serialize writes in the Django wheels feature

Keep the existing active staff superuser requirement and CSRF validation for the document and all actions. The Django admin and any other catalog writer must go through the same wheel services and constraints. Extend the existing form endpoint with `create` and `edit` commands. Keep enable, disable, default and reorder semantics. Use one command per request, reject duplicate parameters and never accept a submitted tier, revision allocation, slug or raw membership.

- Provide the protected list, choice metadata and concurrency tokens through Django's escaped JSON script. Use same-origin form submissions with explicit action, name, design, collection, reviewed catalog and composition versions, and the wheel ID and expected current publication for edits. Bind a client operation ID to the acting administrator and payload. Record a successful operation with the resulting publication atomically so a lost response can be reconciled even after a later rename. Reject reuse with a different payload.
- Acquire the shared head, affected compositions and affected wheels in the same deterministic order for creation, editing, reference publication, availability and ordering. Lock and recheck current versions, name, eligibility, compatibility and default inside one transaction. A change to an unrelated row need not invalidate another row's assignment. Validate the actual choice catalog independently of wheel count.
- For creation append one hidden wheel to the appropriate section. For an edit preserve identity, visibility and position. When a tier changes move that wheel to the end of its new section, preserving the relative order of the rest. Reject a change that would disqualify the enabled free default until a different default is chosen. Keep production exclusions for the reserved wheel and the restricted Tea Room drawing under any name. An eligible design using the `TeaRoom` collection alone does not inherit that drawing restriction.
- On change, write one frozen publication pointing at the selected shared revision. A no-op needs no new version. On a reference edit advance all currently bound `TeaRoom` wheels, including hidden ones. Use the explicit publish operation for `TeaWheel`. Validate all consumers before advancing their pointers together. Roll back the entire operation on failure.
- Return a confirmed result for the addressed row and fresh control data. Use the protected document response with typed embedded data for management submissions, including field errors on 400 and current state on 409. Validate the response before merging it with other in-memory edits. Detect login redirects or invalid responses. On uncertainty re-read the server and reconcile the same operation before retrying. Never infer success from the preview or a matching name.

### 5. Separate offer identity from rendering and access

Use the existing v2 wheel and option descriptors. Keep `key` as the stable wheel slug, `name` as the publication label, `style` as the design and `artwork_version` as its version. Add `composition` and `premium` together for newly issued descriptors. The alternative's `id` still identifies the exact publication. Validate modern descriptors as a complete unit against the supported rendering contract and full tree on a pinned read. Keep a separate legacy decoder for previously issued tuples, cached menus and the original Minimalist. Reject partial, inconsistent and unrecognized combinations. Public shared results retain only `revision` and `root` for their wheel.

Persist the issuing wheel relationship on new versions through the publisher. Keep prior approvals for known historic publications. Avoid blanket approval based on a familiar style or name. Replace key-based eligibility in the model and client with explicit issued-version checks and tier policy. A custom wheel called Lotus cannot acquire or surrender an entitlement by changing its title. For the live picker use `tasting_styles`. Premium application and new saves require the `premium_styles` grant and an affirmative `premium_wheels` decision. Visibility and access remain independent. Check the original owner's existing receipt before new-save authorization on an exact retry.

Use wheel keys for ordering, publication IDs for selection and the rendering contract for samples. A shared preview asset may represent multiple separate offers. Resolve the name from the selected publication. Verify the pinned response against the requested ID and offer before applying it, even for the same drawing and revision. Preserve compatible measurements by ID, removal notices and undo. Never update a draft on a menu refresh. Old history, review and shares read the frozen publication directly.

### 6. Share the header and keep page state local

Preserve the protected Django URL, `backend/templates/admin/tea/wheel/availability.html`, `frontend/vite.config.mjs` and the shell's `WheelAdministration/mount.tsx` adapter. This reuses the site's existing authorization and asset delivery. A second Next administration route would duplicate routing and introduce a separate management interface.

Extract header presentation and shared interactions behind a typed design-system component. Supply account, language and navigation actions through shell adapters. The Next header keeps the existing router, draft behavior and profile slot. The Vite adapter uses ordinary same-origin links for the brand, Tastings, collection, account and settings, plus the normal language and account controls. Use the existing account session discovery and sign-out services. Clear protected state on session loss and reject late results. Do not mount a tasting, copy the Next router or ship prototype context values.

Keep a real `href="/"` Back to tastings link in the Django document, including during load and failure. Keep the existing staff wheel-list destination separate. Move the mount outside the enclosing POST form to prevent nested forms. Preserve CSRF handling and make the existing availability, ordering and default controls reachable on the same page. Reconcile their responses without discarding other pending changes.

Apply Frontend Fundamentals first, then Google TypeScript Style.

- **Readability.** Name wheel, design, collection and publication explicitly. Separate the editing table, creation form and preview. Use shared FormField, Input, Select, Button, Link, Drawer, theme, focus and semantic tokens. Extend shared controls with typed stories before using them on the page.
- **Predictability.** Use a readonly list of confirmed rows, a pending map keyed by wheel ID, a separate creation draft and a discriminated request state. Save from explicit events only. Scope responses by operation, target and session. Clean up requests and listeners on exit. Never silently replace another dirty row with refreshed data.
- **Cohesion.** Shell owns administration and the DOM adapter. Account owns session effects. `shared/models/wheel` owns pure publication checks. `design-system/wheels` owns drawing dispatch and samples. Keep components, styles, stories and tests together within the seven-direct-source-file limit. Retain one permanent Storybook library row per design with original views and prints.
- **Coupling.** Use typed feature entry points and narrow design-system imports. Keep browser transport, Django values, Next and Storybook out of the rendering registry. Test Vite loading independently. Review unknown input guards, exhaustive variants, ID types, handler signatures, explicit return types and hook dependencies. Avoid casts between admin, live and public data.

### 7. Check the interfaces before integration

Freeze the admin input, confirmation, conflict and catalog fixtures alongside the versioned descriptor examples. Compare server-emitted choices and rendering revisions to the registry and test legacy decoding before screen work. Backend owns Django and migrations. One frontend writer owns the shared controls, Vite mount, adapters and stories. One integration owner coordinates generated outputs, gateway fixtures and evidence. Serialize overlapping edits with the changes listed in the [proposal](proposal.md), including the account header, production exclusions and asset checks.

Give each consuming feature operation-specific aliases under its `types/` boundary and explicit service promise results. Pair generated types with runtime validators, then apply domain checks. Use independent valid and minimally invalid examples. Verify the real v2 routes, documented statuses, JSON and vendor media as declared, error and empty responses, actual validator execution and field values through the shared client.

| Feature | Operations under `/api/v2/` | Essential evidence |
| --- | --- | --- |
| Account and shell | GET and DELETE `session/` | Admin, guest, loss of eligibility, sign-out and no stale protected display |
| Tasting wheel and offers | GET `wheels/current/`, GET `wheels/{id}/` | Separate IDs for identical pairs, both collections, order, grants, exclusions, legacy and mismatched versions |
| Tasting save | POST `tastings/` | 201 then 200 with identical receipt, changed publication conflict, unsupported choices, denial and rollback |
| History and review | GET `tastings/`, GET `tastings/{id}/` | Original owner, name, edition, strengths, labels and version after reassignment |
| Sharing | GET `public/tastings/{token}/` | Correct historical drawing and rings, no private wheel metadata, revoked and invalid links |

Run strict `npm run api:verify` after regeneration and again before completion. Exercise the protected HTML form and navigation through separate gateway journeys.

## Risks / Trade-offs

- **Pair support differs by view** → Test all three views and saved results per pair, including archived revision collisions. Keep unverified pairings unavailable.
- **The number of rows grows independently of designs** → Load compact assignments together, reuse sample assets and batch publication reads. Check query counts and scrolling with twenty or more names. Keep shared publication atomic.
- **Older clients assume a fixed set of keys** → Introduce compatible readers before enabling writes. Stale clients must retain their pinned draft and fail safely on an unknown offer.
- **The administration bundle drifts from the website** → Exercise both header adapters and verify production asset loading, keyboard operation and real return links.

## Migration Plan

1. Rehearse on an empty database and an upgraded copy of the preceding catalog. Inventory wheel IDs, names, current versions, assignments, shared trees, original publications, default, order, hidden choices and grants. Stop on ambiguous normalized names, conflicting reserved keys, unsupported mappings or unverified provenance. Report conflicts without renaming data.
2. Add the comparison key, issuance references and operation records. Backfill current identity data without rewriting frozen payloads. Validate the two protected composition bindings. Replace the old bidirectional room constraint and update the reference publisher in the coordinated migration. Keep the previous renderer and legacy read paths.
3. Verify the nine initial wheels and eight-to-one assignment, run setup twice and prove it preserves edits and additional wheels. Enable the management path only with compatible readers. Rehearse creation, concurrent edits, shared publication and recovery using isolated data.
4. On failure before writes restore the verified pre-change state. After new publications exist, suspend management writes, retain the compatible readers and repair forward. Reinstating the old room constraint or dropping named rows would invalidate legitimate assignments and historical references. No deployment or production mutation is part of this proposal.
