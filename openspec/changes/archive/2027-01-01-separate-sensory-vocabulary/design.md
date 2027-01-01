# Separate the two kinds of vocabulary entry

## Context

See the [proposal](proposal.md), [vocabulary](specs/sensory-vocabulary/spec.md) and [storage](specs/tasting-storage/spec.md) contracts. A read-only check at local migration `0028_named_wheels` found 341 nodes, 237 Aroma markers, 104 Family markers, 81 picks in six tastings and 20 publications. Counts describe a test case. Use the actual source set on every installation.

Aroma and Family currently have only a `node_id` primary key in storage. Their choice filters help the editor. Pick can reference any catalog row. The editor also uses CatalogNode as a TeaRoom tree and as standalone vocabulary. Deleting its positional data today would lose work.

## Goals / Non-Goals

**Goals.** Guarantee descriptor-only observations and ordered links, preserve every UUID and support the existing reference editor through a separately verifiable database upgrade.

**Non-goals.** No meaning merges, collection reshaping, new wheel assignments, design changes, client migration, retrospective relabeling or changes to how intensity is determined.

## Decisions

### Put each invariant on the entity it describes

```mermaid
classDiagram
  class SensoryDescriptor {
    UUID id PK
    string key UK
    string descriptor_type
    string en
    string ua
    string cs
    bool retired
  }
  class Family {
    UUID id PK
    string key UK
    string en
    string ua
    string cs
    bool retired
  }
  class Pick {
    bigint group_id FK
    UUID node_id FK
    int intensity
  }
  class FamilyAroma {
    bigint id PK
    UUID family_id FK
    UUID descriptor_id FK
    int position
    json labels
  }
  Family "1" <-- "*" FamilyAroma
  SensoryDescriptor "1" <-- "*" FamilyAroma
  SensoryDescriptor "1" <-- "*" Pick
  ObservationGroup "1" <-- "*" Pick
  Family "1" <-- "0..1" Placement
```

The diagram shows the first checkpoint. Enrich Family and replace Aroma with SensoryDescriptor, using each old node UUID as its own primary key. Preserve nullable, unique stock seed associations. Derive immutable keys from role and seed, or role and UUID for unseeded entries. Keep the seed mapping for commands and motif lookup. Enforce role namespaces, type choices and uniqueness in storage. Check cross-role UUID and source-seed collisions under the catalog lock on import or create, and reject collisions when assembling a publication. Keep the existing language keys and pending historical Czech state. All new publications require validated en, ua and cs.

Use a constrained scalar type. A lookup table supplies no independent data. A direct reference to the old mixed table would still admit a family unless every writer added a discriminator guard. A single descriptor table makes the allowed target explicit. Use a protected lazy Django relation to avoid a new feature import. Preserve `Pick.node`, its physical `node_id`, order, index and group uniqueness. Change only its referenced table. Retain the intermediate ordered join's identity, position and labels when redirecting it.

### Separate classification from eligibility

Use a versioned classification manifest by seed or reviewed UUID. Reconcile against source paths and frozen usage, including historical-only entries. The reference fixture contains 208 active outer choices, seven historical-only aromas, 12 character choices and a combined ring of ten. Proposed stock types for review are taste for Sweet, Salty, Sour, Bitter and Umami, and texture for Astringent, Viscous, Buttery, Velvety and Rough. Require explicit review of ambiguous senses before conversion. Never assign a type from a translated word alone.

For a new custom entry the existing editor supplies context. Use aroma for standalone or outer entries and character for the character branch. For new mixed-ring entries use a provisional taste classification with a review flag until classified by key. Exclude provisional classifications from merges. For ambiguous legacy rows require a reviewed mapping before cutover. Moving a descriptor never reclassifies it. Pinned tree traversal in `snapshots.iter_leaf_eligibility` still decides intensity. Retain all original request IDs when calculating receipts.

### Keep one writable owner

Keep the reference source attributes (optional parent to Family, position, color, ring, standalone) temporarily on the respective rich rows, including root leaves and unplaced entries. Preserve Placement and the FamilyAroma join until the [membership change](../2027-01-01-normalize-collection-memberships/design.md) proves parity. Return a read-only union projection of the two roles for the legacy node list and translation review. Use fixed role literals for the existing leaf/category wire shape. This avoids two synchronized writable catalogs.

Preserve Django URL names, content type identities, existing permissions, history, autocomplete, form fields and search through an unmanaged read projection and legacy admin registrations. Route writes through the existing atomic publication service, never through the projection. Keep the read-only aroma adapter and the family inline. Check discovery in `tea/models.py` and registration in `tea/admin.py`. Preserve the existing separation between catalog permission checks and the superuser-only named-wheel page, including CSRF.

Wheels owns vocabulary, publication, queries, snapshot projection, translation and seed code. Keep one Django app. Lock Head, check the expected editor revision, then lock affected compositions by key and wheels by primary key. Keep edits and publication atomic. Tasting submission retains owner-first serialization, receipt lookup before validation, exact pinned membership, access and atomic group creation. History, sharing and account export read original IDs. No joins to live names on historical reads.

### Preserve the consumer contract

Keep the existing v2 operations, OPTIONS, media, control links, errors, caches and disclosure rules. Preserve the operation-derived aliases in feature `types/` and explicit service outputs including `CurrentWheelV2Response`, `PinnedWheelV2Response`, their envelopes, `SaveBody`, `ReceiptResponse`, `HistoryResponse`, owner detail, `PublicResponse` and `ExportResponse`. Shared HTTP must run the generated validators. Keep vocabulary internals out of client types and payloads.

Use independent valid fixtures and failing controls under `frontend/verification/openapi/cases/`. With the generated pair checked, use strict `npm run api:verify` to exercise real current and pinned GETs, save and replay, history and detail, anonymous sharing and verified export. Assert method, template, media, status, value, validator execution and domain guards. Compare legacy inline roots with shared revisions, including historical Czech supplements. The existing Storybook catalog and named-wheel page remain the visual references. No new UI, prototype or client code is required.

## Risks / Trade-offs

- **Historical migration imports** → Isolate historical entry points before changing the ORM. Check 0018, 0020, 0022, 0026 and 0027. In particular 0026 calls `consolidate()` on runtime models. Freeze its pre-split behavior against the correct historical schema, preserving import paths and already applied migration identities. Test the populated path that enters that function.
- **Hidden callers** → Before the move, extend `testing/backend/upgrade.py`, HTTP, Czech and upgrade probes and `testing/deployment/role_fixture.py` with independent before/after projections. Keep old-source checks intact. Reject missing rows and unexpected differences even if counts match. Do not edit protected references to accept drift.
- **Temporary source fields** → Track exact removal in the next change. Compare both visible projections and dormant edits. No snapshot-only reconstruction.

## Migration Plan

1. On a disposable copy capture a recoverable backup, revision, migration leaf, grants and source fingerprints. Inventory seed and UUID sets, every role and reference, orphan or missing markers, classification decisions, translation approvals, visible roots, unpublished work, admin permissions, picks and receipts. Stop for unresolved discrepancies. Historical-only valid leaves survive even without a current membership.
2. With writers quiesced, use ordered migrations in `tea` to expand, backfill from historical models, reconcile each row and redirect protected foreign keys. Validate before retiring the mixed table and old marker definitions. Keep no parallel live writer. Preserve raw publication JSON, translation hashes, identities, defaults and head pointers.
3. Exercise fresh creation, pre-0026 upgrade, populated 0028 upgrade, interrupted upgrade, seed twice and restore under separate database roles. Check the original client with the historical projection on an isolated read-only copy. Compare whole records, including membership, review inventory, picker and HTTP fixtures. Release the next change only on a verified one-to-one mapping.
4. Roll back failed transactional steps. After destructive schema cutover, keep writes stopped and restore the verified pre-change backup with the matching application and grants. Recheck versions and observations before resuming. Never run old writers against the split schema.
