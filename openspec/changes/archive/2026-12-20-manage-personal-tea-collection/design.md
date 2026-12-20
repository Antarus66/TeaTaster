# Design

## Context

The app has an empty home card and no tea model. Each saved session will refer to exactly one personal tea. See the [proposal](proposal.md) and [behavior contract](specs/tea-collection/spec.md).

## Goals / Non-Goals

**Goals**

Provide a reusable owner-scoped source of tea metadata.

**Non-Goals**

Images, tea-specific timelines and comparisons are deferred.

## Decisions

1. Use TeaType with administrator-managed names and Tea with owner, nonblank name, protected type reference, optional producer and harvest year, and archived_at. Keep names non-unique because distinct teas may share them. Restrict removal of referenced types. One live foreign key ensures corrections appear in earlier sessions.

2. Provide a collection page backed by /api/v1/teas/ and read-only /api/v1/tea-types/. Scope lookups to the authenticated user and derive ownership on create. Reuse validation and the tea form for inline creation at Save. Archive via a state update, filtering archived records from active choices while resolving referenced teas in detail reads.

## Risks / Trade-offs

Another tab may archive a selected tea → recheck status inside the save transaction. Editing metadata can change historical and shared displays → label the edit as applying to all references.

## Migration Plan

Migrate types and teas before enabling the page. Populate available types through Django Admin. Hide the page on rollback while retaining records and foreign keys.
