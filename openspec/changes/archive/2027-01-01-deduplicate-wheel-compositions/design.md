# Shared wheel compositions

## Context

See [the proposal](proposal.md) and the [catalog requirements](specs/wheel-catalog/spec.md). On the local database at checkout `e08f7720`, six wheels point to eleven total publications, including earlier versions. The following comparison uses the current ordered relations and the published trees. The numbers are test examples, never installation IDs or migration selectors.

| Current designs | Current family records | Target | What stays design-specific |
| --- | --- | --- | --- |
| Glazed Cup and Cloudy Mountains | 60 shared | `TeaWheel` | Separate artwork, tiers and publications |
| Citrus | 60 separate | `TeaWheel` | Citrus artwork and pigments |
| Shino | 60 separate | `TeaWheel` | Artwork and localized family captions |
| Lotus folio | 28 shared with Tea Room | `TeaWheel` | Lotus artwork, premium access and earlier editions |
| Tea Room | Same 28 | `TeaRoom` | Reference artwork and local availability |

The four 136-aroma editions agree on all ordered leaf IDs and group boundaries. Shino uses longer captions such as “Green leaves & vegetables” for “Greens”. The two stock compositions share 48 aroma IDs. Compare actual IDs on each installation. The existing `refresh_reference` republishes Lotus on each reference edit. The grouped publisher currently excludes both room and lotus.

## Goals / Non-Goals

**Goals.** A composition owns the sensory choices, their order, ring eligibility and hierarchy. A design owns the appearance. A publication binds a design to an immutable composition revision. Changes to access or artwork cannot fork the tree.

**Non-goals.** No new picker, design options, pricing, entitlement, admin route or composition management screen. No renaming Tea Room or the product. No mass update of draft storage, old publications or customer data. The separate frontend consolidation, edition promotion and Storybook catalog changes can use this contract. The selected reading pane remains in its prototype until its own replacement is verified.

## Decisions

### 1. Share both editable membership and published content

Keep one Django app, `tea`. Define the following relationships in `backend/tea/features/wheels/` and retain discovery through `tea/models.py` and `tea/admin.py`.

```text
Wheel ────────────────► Composition ──► ordered families and memberships
  │                           │
  └─ current ─► WheelVersion  └─ current ─► CompositionVersion
                      └───── pinned ──────────────▲
Tasting ── pins ───► WheelVersion
```

- Use exactly two stable, unique composition identities, `TeaWheel` and `TeaRoom`. Use a protected, required reference on each wheel. A constrained natural key permits a database check for the biconditional `wheel.key == "room"` if and only if its composition is `TeaRoom`. Reserve the room key, including on rename, imports and restore. Reject unknown names, missing targets and wrong assignments in the service and database.
- Replace wheel-owned ordered links with composition-owned placements. Preserve the reusable aroma catalog. Enforce unique membership, sibling positions, in-composition parents, valid depth, rings and cycle checks. Use the existing reference editor as the sole author of the `TeaRoom` hierarchy. Derive its placements under the same lock. Keep translations or labels specific to one membership scoped to that composition. Reference edits cannot leak through shared aroma IDs into a later unrelated publication.
- Freeze one complete multilingual tree in `CompositionVersion` per published composition revision. Reuse the current revision for unchanged content and artwork-only releases. Each new `WheelVersion` references the frozen revision and stores its own edition metadata and only sparse, validated display overrides keyed by canonical node ID. Overrides may change localized captions or presentation colors only. Reject unknown targets and duplicate or structural overrides. Freeze them with the wheel publication.
- Require exactly one source on each publication, a protected composition revision or a pre-migration legacy root. New publications always use the former. Keep historical roots, old category IDs, version IDs, stamps, translations and recorded choices immutable. A private full-tree copy for each new wheel would reintroduce the duplication. A pointer to a mutable live tree would change saved tastings.

### 2. Make publication atomic

The wheels feature owns the binding rule, validation, version creation and access checks. Keep admin permissions, the existing protected POST paths, CSRF, existing staff restrictions and the superuser-only availability controls. Expose shared membership through the existing catalog administration paths. Reject edits that would silently fork a wheel. Preserve individual publication of artwork and wheel settings.

Use one transaction for publication. Lock `Head` first, then the affected composition, wheels and membership rows in stable primary-key order. Check the expected revision and pending edits after acquiring locks. Validate the entire candidate and its display overrides before advancing any current pointer. A membership publish produces one composition revision and matching independent wheel publications for all bound wheels, including hidden wheels. An artwork-only publish changes one wheel. A no-op changes neither version count nor IDs. Guard repeat and concurrent requests with the same lock and uniqueness constraints.

Keep `Head.current` for Tea Room reference editing and `Head.default_wheel` for the preferred free wheel. Replace runtime mirroring to Lotus with room-only publication. Explicit publication of `TeaWheel` is separate. Preserve administrator ordering, default, exclusions, staff privileges and the distinction between release flags and grants. An installation that excludes Tea Room still preserves its catalog and all pinned versions.

### 3. Preserve the wire format and the drawing

Use a single wheels-owned reader to resolve the pinned root for both storage formats. Apply display overrides and historical `WheelTranslation` additions to a fresh representation. Never mutate the shared tree. Update raw-root consumers in validation, seed verification, translation review and version fingerprints. Retain the exact old source and digest for legacy review batches. Read related revisions alongside existing publications to preserve bounded query counts for history, details and shares.

Keep `WheelVersion.id` as the save and replay identity and the API's `revision` as the rendering discriminator. The composition revision is internal. Keep existing drawing codes. Reserve a new unused grouped revision for current Lotus (candidate 6 after a collision check) and give it a distinct supported artwork version. Recognize historical Lotus revisions separately. A published Lotus must never resolve to the Glazed Cup drawing merely because their trees match. Public reads only receive `revision` and `root`. Preserve existing public rendering for the other editions. Reject incompatible private key/style/artwork/revision combinations and malformed grouped trees. Use the existing unavailable state for unsupported revisions. Update compatible readers before offering the new revision. Cached menus must refresh before selecting an obsolete version. Preserve pending payloads and active drafts.

| Operation under `/api/v2/` | Contract and caller | Required evidence |
| --- | --- | --- |
| GET `wheels/current/`, GET `wheels/{id}/` | Wheels views and serializers, home and tasting resource readers | Effective default, enabled order, new and historical publications, exact localized content, 404 and malformed controls |
| POST `tastings/` | Tasting submission, validator and save service | Correct tier checks, 201 then identical 200 receipt, rejected inner-ring or category IDs on new Lotus, eligible old draft and denied new selection |
| GET `tastings/`, GET `tastings/{id}/` | History, owner detail and review | Mixed storage, stable pick order, per-version colors and labels, scope, filtering and constant query counts |
| GET `public/tastings/{token}/` | Sharing serializer and public reader | Authorized old and current results, correct drawing, closed and revoked links, no owner, grant, edition or composition metadata |

Retain operation-derived aliases under each consumer's `types/` and explicit service promise results. Keep generated types and runtime validators paired. Use independent valid and invalid examples per operation and strict real requests with route, method, status, media, field, validator execution and domain checks. One unchanged schema fingerprint cannot establish semantic compatibility.

### 4. Share frontend interpretation

- **Readability.** Name the distinction between a legacy reference tree and a grouped publication in the pure `shared/models/wheel` resolver. Keep the existing public entry. Resolve by version metadata rather than labels or leaf counts.
- **Predictability.** Use a narrowed, readonly TypeScript result for the supported renderer and tree shape. Validate before rendering, including public reads with no private edition. Keep hook dependencies scoped to the pinned wheel and current language. Refreshing a menu cannot trigger a draft write.
- **Cohesion.** The design system owns `AromaCircle`, `ProfileScene` and `WheelPreview`. Reuse their controls, tokens, responsive layout and keyboard behavior. Select the same deterministic composition for the still, animated preview and projections. Map illustrated motifs using verified stable family identities for the revision. Keep a separate historical mapping where needed. English labels and database IDs from a different installation are unsafe lookup keys.
- **Coupling.** Tasting owns `useWheelSwitch`, `switchWheel`, persistence and undo. Use actual stable-ID intersections. Never match by caption or position. History, review and sharing use their pinned publication. Keep the two feature flags and account grant independent of rendering and storage. No React import in shared models and no production import of Storybook fixtures.

Retain the behaviors in [tasting-wheel](specs/tasting-wheel/spec.md) and [tasting-styles](specs/tasting-styles/spec.md). Add current and historical Lotus examples to the owning typed stories, keeping the old IDs and fixed sample data. Compare full wheel, profile and tower for both editions, Shino captions, all supported locales, keyboard, touch, reduced motion and unavailable states. The separate B catalog in `frontend/stories/WheelLibraryPrototype.stories.tsx` and its fixtures are outside this change's write scope.

## Risks / Trade-offs

- **Silent data loss from matching labels or counts.** Match ordered leaf IDs, membership boundaries, ring, approved seed lineage and all localized differences. Reject ambiguous mappings and report the exact conflict. Preserve a mapping of old category IDs where required for replay.
- **Partial cutover or drift.** Refuse altered sources and inconsistent draft memberships before mutation. Test stale editors, failed publication of the last wheel and two installers racing. Prevent obsolete seed and restore paths from recreating active duplicates.
- **A new current version could strand older clients.** Exercise historical and new readers with independently recorded examples before activation. Keep the original API allowlists and server-side validation. Check query counts and rollback with populated data.
- **One composition edit reaches many wheels.** Validate all bound designs in the same transaction. A single failure leaves the prior revision available everywhere.

## Migration Plan

1. Record a read-only inventory of wheel and version IDs, ordered placements, pending changes, memberships, grants, translations, picker preferences, snapshot checksums and replay examples. Check fresh, populated, customized and partially initialized databases. Use the verified Glazed Cup grouped source even when hidden. Never use Tea Room or the installation default to reconstruct it.
2. Add the schema after the current migration leaf (currently `0025_picker_order`). Preserve the historical app registry paths used by migrations 0018 and 0020. Prepare a compatible reader for both storage formats before writing any new publication. Standard empty installations seed directly into the two compositions. Refuse an incomplete populated installation with an actionable diagnostic.
3. Under the catalog lock, repeat preflight. Compare Citrus and Shino by ordered stable aroma IDs at each group and permit only approved differences. Preserve Shino captions as sparse overrides. Reuse the verified Glazed Cup and Cloudy Mountains category identities. Preserve the reference catalog independently, including validated local edits. Abort on unresolved conflicts before committing any change.
4. Bind the six current designs and create only the necessary new publication envelopes. Remove obsolete active per-wheel links, redundant membership rows and unreferenced duplicate stock groups only after proving provenance and checking references. Retain original snapshots and any identities needed for historical reads. Keep unrelated custom data. Verify two composition owners, one 60-placement and 136-membership standard tree, one reference hierarchy, all bindings and old-versus-new read parity. Rerun setup twice.
5. Update `seed_wheel`, reference refresh, grouped publication and `--restore-minimalist-v1` handling. Preserve access to the original 144-aroma publication. Reject an attempt to restore it as the active composition while the new rule applies. Confirm no reattachment of Lotus to Tea Room. Rehearse migration and seed roles with the integrated deployment tooling on disposable databases.
6. **Recovery.** Before activation, a failed transaction restores the old catalog. Retain a verified backup and former current pointers for the release rehearsal. After activation, quiesce writes before recovery. Use the dual-format reader and a forward repair preserving any new IDs and tastings. Only restore the prior database image if no newer writes can be lost. Do not reverse migrations over live references or roll back to an incompatible reader.
