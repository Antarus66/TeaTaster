# Design

## Context

The JSON tree contains 146 named nodes with unique keys and both locale entries. The synthetic root is unnamed. The chart and chip currently translate by mutable name. See the [proposal](proposal.md) and [behavior contract](specs/wheel-catalog/spec.md).

## Goals / Non-Goals

**Goals**

Keep identities stable across moves and preserve entire historical trees in a single read.

**Non-Goals**

Historical markup, manual publication and per-tasting copies in PostgreSQL are excluded.

## Decisions

1. Model CatalogNode with immutable UUID and kind, parent, position, English and Ukrainian labels, color and retired flag. Import the original keys once with a unique seed mapping, preserving array order and the synthetic root. Map the existing ua locale to Ukrainian. Allow arbitrary nesting, validate parent kind and cycles, and hide descendants of retired categories without mutating their flags.

2. Serialize all admin mutations through one transaction locking the catalog head. Reject stale base versions, validate the resulting tree and append one WheelVersion containing ordered JSONB, schema revision and publication time. Advance the head in that transaction. Prevent direct changes to snapshots and bypass through bulk admin actions. A full snapshot per edit makes retrieval independent of replaying every edit.

3. GET /api/v1/wheels/current/ returns a fresh head with its tree. GET /api/v1/wheels/{id}/ resolves immutable versions. Use IDs in the client tree and both localized names from the response. Category rename or move keeps identity. A different aroma gets a new identity. Empty categories must never become selectable leaves.

## Risks / Trade-offs

Repeated seed imports could overwrite later edits → use a unique initial import marker and atomic seed. Stale concurrent admin edits → show an explicit reload conflict. Storage grows by one small tree per edit → share versions across all sessions.

## Migration Plan

Load a frozen copy of the current schema and locales with an idempotent Django seed command before switching the frontend. Check parity with all nodes. Recover by publishing a corrected version and retaining any version already referenced.
