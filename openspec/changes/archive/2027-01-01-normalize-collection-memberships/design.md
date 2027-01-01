# Move hierarchy and membership into each collection

## Context

See the [proposal](proposal.md) and [catalog requirements](specs/wheel-catalog/spec.md). Start from the [verified vocabulary](../2027-01-01-separate-sensory-vocabulary/design.md). Placement currently has a one-to-one family link and a parent family ID. FamilyAroma attaches members to a family globally. The reference editor separately rebuilds visible rows from source fields. Its broad deletion in `_reference_rows` could remove another collection's members once families are reusable.

## Goals / Non-Goals

**Goals.** One editable source per placement, one frozen tree per revision, and preservation of dormant or unplaced work. A change to one collection can be verified without publishing the other.

**Non-goals.** No new collection types, new admin controls, vocabulary merges, wheel copies, editorial redesign, changes to historical trees or changes to the compatible design matrix.

## Decisions

### Make the occurrence own the children

```mermaid
classDiagram
  class Placement {
    bigint id PK
    string composition_id FK
    UUID family_id FK
    bigint parent_id FK
    int position
    string ring
    string color
  }
  class FamilyMembership {
    bigint id PK
    bigint placement_id FK
    UUID descriptor_id FK
    int position
    json labels
    string color
  }
  Composition "0..1" <-- "*" Placement : scopes
  Family "0..1" <-- "*" Placement : identifies
  Placement "0..1" <-- "*" Placement : parent
  Placement "1" <-- "*" FamilyMembership
  SensoryDescriptor "1" <-- "*" FamilyMembership
  Composition "1" <-- "*" Wheel
  Composition "1" <-- "*" CompositionVersion
  CompositionVersion "0..1" <-- "*" WheelVersion : frozen tree
  Wheel "0..1" <-- "*" WheelVersion : issuer
```

Every ordinary placement has a collection and family. Replace the one-to-one restriction with unique (composition, family), and use a nullable parent placement. Resolve the parent by old (composition, parent family) during backfill. Keep placement IDs internal. Use the family UUID in the published tree. Pin ring, color, position, contextual label overrides and branch availability on the placement. Preserve leaf-specific color, ring if present, availability, position and sparse language overrides on each membership. Resolve labels from the vocabulary plus explicit local overrides, then apply the wheel's existing artwork and display overrides. Preserve exact override keys even when values currently match. Keep `flowing-family-` keys for supported motifs.

Two constrained exceptions keep existing behavior without inventing published categories.

- An editable unplaced family can have one draft placement with no composition, parent or public position. It keeps its ordered members, remains outside published queries and acquires a collection when assigned. Unplacing it preserves work. A second unplacement cannot overwrite an existing draft.
- The admin test in `wheels/tests/test_admin.py` creates a reference leaf with no parent. Only when needed, use one internal TeaRoom root placement without a family, parent or position to own direct root members. Flatten it on projection and check its members against root family slots. It never has a UUID in the published namespace. No root placeholder is needed for either stock tree.

Constrain these shapes explicitly, including null cases. Use a same-collection composite foreign key for a non-null parent, with a unique referenced pair (composition, id). Forbid draft parents and self-parenting. Use deferrable unique sibling slots including null parents, excluding drafts and the root holder by their null position. Use a partial unique index for each exceptional case, unique membership per (placement, descriptor) and unique ordered membership slots. Detect cycles, foreign ancestors and mixed child/member position conflicts in the locked edit service, with deferred database checks at commit for structural writes. Order edits under the same collection lock. Revalidate reachability, distinct output UUIDs, ring inheritance, group depth, nonempty visible branches, all labels and design constraints at publication.

A join on (family, descriptor) alone cannot express different contents for the same family. A copy per wheel would reintroduce duplicated composition data. Sharing a single placement among designs of the same collection avoids both problems.

### Retain context and existing editing behavior

Wheels owns both writers. Eliminate runtime `_reference_rows` reconstruction and scoped delete/reinsert. Derive the original editor fields from placements and memberships, including hidden rows. A reference move changes only TeaRoom links. Keep independently retired children on restore. Use the existing standalone editor scope to distinguish an unplaced draft from a TeaWheel inline and the protected TeaRoom editor. An inline must resolve exactly one authorized target or fail through existing validation. Never select the first matching family. Keep historical admin permissions, URLs, revision fields, CSRF, autocomplete and restrictions.

Keep vocabulary-wide retirement distinct from local visibility. For a reference-only rename or retirement of a shared entry, use placement or membership context so another collection retains its existing values. A genuine vocabulary edit stays subject to the existing publication rules. Keep unassigned source defaults needed by the old forms in editorial metadata, outside the active tree. Preserve the distinction between unassigned standalone entries and retired reference entries. Replacing a descriptor clears the old descriptor's local overrides. Reordering preserves them.

Serialize under Head, then compositions by key and affected wheels by primary key. Lock affected placements and memberships in consistent primary-key order within that transaction. Verify source and expected revision under lock, including stale inlines. Keep named assignments and collection edits under the same order. Reference edits publish to all TeaRoom bindings, including hidden ones. Retain the protected, ineligible editor cursor when no wheel is bound. Explicit TeaWheel publication advances all its bindings atomically. Reject incompatible overrides, concurrent stale input or invalid structure before advancing any pointer. No global republish on migration.

### Reconcile historical material independently

| Observed source at 0028 | Destination | Control |
| --- | --- | --- |
| 60 TeaWheel placements, 136 links | 16 top families, 44 subgroups and their ordered members | Compare IDs, aliases, motifs, order and pigments |
| 28 TeaRoom placements, 142 links | Reference structure including pruned editor state | Compare 120 outer, 10 mixed and 12 character choices |
| 16 unplaced Minimalist families, 144 links | Immutable source archive for confirmed historical rows | Match original seeds, labels, sequence and historical versions |
| Customized or unpublished work | Editable source in its own scope | Compare dormant data separately from visible trees |

Keep a versioned, read-only archive of unmatched historical source records with source IDs, keys, positions, relationships, overrides, evidence of origin and a content fingerprint. Reference existing descriptors and version IDs in the manifest. Do not copy entire frozen trees. Verify Minimalist provenance against actual source and publication data. A seed prefix, no placement or a count of 144 alone proves nothing. Preserve edits beyond stock as drafts and stop on ambiguous conflicts. The local WheelFamily table is empty. Reconcile nonempty installations against their editions before removing the legacy relation. Preserve historical migration readers.

### Preserve the consumer contract

Keep the existing v2 operations, OPTIONS, media, control links, errors, caches and disclosure rules. Preserve the operation-derived aliases in feature `types/` and explicit service outputs including `CurrentWheelV2Response`, `PinnedWheelV2Response`, their envelopes, `SaveBody`, `ReceiptResponse`, `HistoryResponse`, owner detail, `PublicResponse` and `ExportResponse`. Shared HTTP must run the generated validators. Keep vocabulary internals out of client types and payloads.

Use independent valid fixtures and failing controls under `frontend/verification/openapi/cases/`. With the generated pair checked, use strict `npm run api:verify` to exercise real current and pinned GETs, save and replay, history and detail, anonymous sharing and verified export. Assert method, template, media, status, value, validator execution and domain guards. Compare legacy inline roots with shared revisions, including historical Czech supplements. The existing Storybook catalog and named-wheel page remain the visual references. No new UI, prototype or client code is required.

## Risks / Trade-offs

- **Inactive material disappears in a visible-tree comparison** → Inventory source by primary key, disposition and field, including reference entries omitted by empty-branch pruning. Require exactly one accounted disposition per input link.
- **New collection hierarchy changes output** → Compare complete versions, per-design overrides, reviewed labels, drafts and saved public results independently. Preserve the original placement IDs and membership IDs where rows map directly.
- **Concurrent reordering or a failing final wheel** → Test competing transactions on PostgreSQL, commit-time constraint violations and rollback of all edits and version pointers.

## Migration Plan

1. After stage one, capture a verified backup and source inventory with writers stopped. Build a deterministic dry run of placements, members, root choices, archives and draft dispositions. Resolve source conflicts before writes.
2. Expand and populate placement, parent, contextual and membership fields in dependency order. Reconcile visible reference links with the full source including retired and root entries. Compare each draft to its own editable source, separately from current publications. A shadow projection must reproduce all previously renderable outputs.
3. Switch both editors, seeders, review queries and snapshot builders in one cutover. Validate constraints and remove superseded writable fields, FamilyAroma and WheelFamily only after parity. Retain one vocabulary and exactly two active compositions.
4. Rehearse fresh, upgraded, interrupted and repeated installs and a backup restore with separated roles. Roll back the transaction on discrepancies. After contraction restore the matched backup and code before reopening writes. Hand off only when cross-collection isolation, historical recovery, access and consumer checks pass.
