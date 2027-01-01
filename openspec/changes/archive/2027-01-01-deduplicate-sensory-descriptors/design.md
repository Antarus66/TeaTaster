# Resolve reviewed sensory meanings without rewriting observations

## Context

See the [proposal](proposal.md), [review rules](specs/sensory-vocabulary/spec.md) and [publication rules](specs/wheel-catalog/spec.md). This design consumes the [placement model](../2027-01-01-normalize-collection-memberships/design.md) and [typed vocabulary](../2027-01-01-separate-sensory-vocabulary/design.md). Current clients intersect exact published IDs when switching wheels. Tasting validation, replay, history and public reads depend on those IDs.

## Goals / Non-Goals

**Goals.** One independently reusable descriptor per approved meaning. Maintain an auditable relationship between that meaning and earlier identities. Make unsafe or ambiguous cases visible to an operator before any write.

**Non-goals.** No indiscriminate string merge, deletion of historical descriptors, new analytics, client alias protocol, modification of earlier selections or automatic publication. No specific pair is authorized by this plan.

## Decisions

### Count identities before comparing words

Build a deterministic inventory in `tea/features/wheels/`. Include descriptors without current memberships, retired, draft and archived sources, every placement, frozen versions and reviewed translations. Collapse fan-out by UUID before counting. Include local overrides and version context as evidence. Emit stable, sorted UTF-8 data with the algorithm version and a digest over exact source records and related state. Keep normalized search forms separate from original text. Use Unicode normalization, case folding, trimming and whitespace folding per language. Preserve accents and script. Never translate or stem automatically. Accept nominated pairs even when no strings match.

The following local examples illustrate how to review candidates. The audit must recompute them from each installation.

| Evidence | Treatment |
| --- | --- |
| 136 + 142 − 48 = 230 active IDs, plus seven historical-only | Distinguish shared IDs, physical rows and canonical meanings |
| Sandal and Sandalwood on one UUID | Existing local label difference, no merge |
| `lime-fruit` and `lime` | Separate citrus and mineral senses even with equal English names |
| `muscat` and `sample-9-2` | Czech names match. Check spice versus grape context |
| `raw-earth` and `sample-11-3` | Czech names match. Check moisture and earth context |
| `skin` and `sample-15-2` | Ukrainian and Czech names match. Check the original source meanings |

The audit reports contexts and collision counts without identifiers for owners, tastings or grants. Use the existing translation review pattern for structured input, while keeping translation approval and identity approval independent. A report, shared word or approved translation alone cannot authorize a merge.

### Keep one writable canonical descriptor

```mermaid
classDiagram
  class SensoryDescriptor {
    UUID id PK
    string key UK
    UUID canonical_id FK
  }
  class FamilyMembership {
    bigint placement_id FK
    UUID descriptor_id FK
    UUID source_descriptor_id FK
    json labels
  }
  class DescriptorDecision {
    UUID decision_id PK
    string source_digest
    string payload_digest
    string outcome
    string reviewer
    json evidence
    json changes
  }
  SensoryDescriptor "0..1" <-- "*" SensoryDescriptor : survivor
  SensoryDescriptor "1" <-- "*" FamilyMembership : meaning
  SensoryDescriptor "0..1" <-- "*" FamilyMembership : prior occurrence
  SensoryDescriptor "1" <-- "*" Pick : recorded UUID
  DescriptorDecision ..> SensoryDescriptor : reviewed identities
```

A null canonical reference means the row represents itself. For an approved merge, mark each absorbed row as an immutable alias that points directly at a surviving canonical row. Protect existing UUIDs, keys, seed mappings and historical labels. Disallow self-reference, cycles, alias targets, incompatible or provisional types and implicit retirement changes. If a surviving group later joins another group, require explicit review of its entire alias set and flatten all references atomically. Keep a single authoritative key namespace on descriptor rows. Do not copy alias keys into a second editable dictionary.

The nullable source on a membership records an earlier published choice when its original ID differs from the survivor. Enforce that it resolves to the same canonical descriptor. The normal case still uses one FK. New assignments use the surviving ID. Replacing a meaning clears the source and overrides. Reordering or republishing an existing occurrence preserves them. For each changed occurrence compute sparse overrides needed to reproduce its pre-merge effective en, ua and cs plus existing explicit overrides. Maintain exact design override targets, ring behavior and retirement. Compare the projected wire tree before and after each merge.

For example, suppose a reviewed pair has source A in TeaWheel and B in TeaRoom and A survives. Both memberships refer to A. The existing TeaRoom membership also remembers B, so the renderer and existing draft still see B. A newly authored membership uses A. Exact-ID switching retains its existing behavior. This trade-off preserves old clients and provides one editable meaning. Automatic matching between differently issued IDs would require a separately reviewed client contract.

### Make review explicit and repeatable

Use a private Django management command with read-only audit as the default. Keep parsing and output in the command, inventory in wheel queries, validation and application in the wheel domain. The command can obtain aggregate collision checks from a tasting-owned read query. Do not introduce a wheels-to-tastings import. Use no personal data in artifacts or logs.

- A decision identifies its immutable ID, format version, inventory digest, exact source UUIDs and keys, outcome (merge, distinct or defer), survivor for a merge, reviewer, rationale, evidence and explicit approval. Include the expected pre-state of affected memberships and aliases. Reject duplicate keys, overlapping contradictory groups, unknown identities and ambiguous survivors. Distinct decisions block later merges until explicitly superseded. Deferred pairs remain open. Track changed context for renewed review.
- Dry run validates the whole manifest and reports old and new counts, affected occurrences, overrides, conflicts and unchanged publication fingerprints. Provide separate, explicit application with the reviewed input. A management command is sufficient for operators. A new review UI would require its own design decision.
- For application, serialize under Head, lock compositions and wheels in stable order, then lock affected placements, links and descriptor UUIDs in stable order. Check decision IDs before testing source freshness. An identical committed request returns its recorded outcome. Reject reused IDs with different payloads, stale sources or partial batches. Recompute inventory and all guards under lock. Write the mappings, links and append-only decisions in one transaction. Issue no publications. Include actor, outcome, review evidence, input digest, exact before/after changes and execution time in the decision record.
- Block collisions anywhere in active, hidden, draft, restorable or archived structures, every original frozen tree and stored observations. A historical publication containing both identities blocks even if no one picked both yet. This also protects concurrent old draft saves without changing owner-first save locks. Reject broken pins and ambiguous history. Never collapse strengths, transfer selections or use aliases for access or replay.

### Keep future writes consistent

Seed, import, admin and membership services resolve exact canonical keys and registered alias keys before insert. Enforce unique keys at the database and retry conflicts by reading the winner under lock. Reject an incompatible payload for a known key. Reuse an existing identity for a membership. Keep alias entries read-only for historical lookup and prevent independent assignment or resurrection.

The legacy add form sends labels and context without a vocabulary key. A reviewer can explicitly reserve an exact combination of authoring scope, parent identity, sensory type and all three source labels for a known meaning. Record that binding with the decision. Under the catalog lock, reject an exact repeat through existing validation before minting a new UUID. Invalidate the binding if its evidence changes. An unreviewed spelling or a shared label alone cannot prove equivalence. Give an unmatched entry a durable key and include it in the next audit. Never impose global name uniqueness.

### Preserve the consumer contract

Keep the existing v2 operations, OPTIONS, media, control links, errors, caches and disclosure rules. Preserve the operation-derived aliases in feature `types/` and explicit service outputs including `CurrentWheelV2Response`, `PinnedWheelV2Response`, their envelopes, `SaveBody`, `ReceiptResponse`, `HistoryResponse`, owner detail, `PublicResponse` and `ExportResponse`. Shared HTTP must run the generated validators. Keep vocabulary internals out of client types and payloads.

Use independent valid fixtures and failing controls under `frontend/verification/openapi/cases/`. With the generated pair checked, use strict `npm run api:verify` to exercise real current and pinned GETs, save and replay, history and detail, anonymous sharing and verified export. Assert method, template, media, status, value, validator execution and domain guards. Compare legacy inline roots with shared revisions, including historical Czech supplements. The existing Storybook catalog and named-wheel page remain the visual references. No new UI, prototype or client code is required.

## Risks / Trade-offs

- **Over-merging** → An explicit no-merge decision and supporting source contexts survive future audits. Require a reviewed replacement decision before revisiting it. No minimum reduction target.
- **Counting physical rows as meanings** → Count distinct resolved canonical IDs in the audit. Retained alias rows protect historical picks. Report physical, active, canonical, alias and unresolved counts separately.
- **Partial changes or stale approval** → Fail the whole batch on a changed membership, label, alias, linked publication or conflicting decision. Test lost acknowledgements and concurrent writers.
- **Large historical inventories** → Read each shared tree once, retain per-edition overrides and stream the remaining inline versions. Verify bounded queries and memory. Keep the command outside HTTP request paths.

## Migration Plan

1. After stage two, rehearse a backup and restore, then add nullable canonical and source references, constraints and decision storage. Existing descriptors resolve to themselves. Migrations and repeated seeding must create zero merge decisions.
2. Run the audit in read-only mode. Exercise distinct, deferred, rejected and approved synthetic fixtures. Compare every projected occurrence, publication, pick and receipt. Preserve original translation review fingerprints.
3. Require a separate reviewed manifest before any real merge. Apply only the reviewed batch, verify exact counts, unchanged publication hashes and idempotent retry, then retain restricted evidence. No reviewed pairs is a valid result.
4. Roll back failed transactions. For a wrong committed decision use a separately reviewed compensating operation based on the recorded before-state, with freshness checks and fresh audit evidence. Block reversal if later dependencies prevent lossless repair. For a failed schema cutover restore the verified matching backup and application before resuming writes. Never overwrite later user data to undo a merge.
