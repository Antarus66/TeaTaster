# Design

## Context

The home route renders DegustationList with a placeholder. Owner detail, metadata updates and local Start behavior are available from previous changes. See the [proposal](proposal.md) and [behavior contract](specs/tasting-history/spec.md).

## Goals / Non-Goals

**Goals**

Make private results easy to find and deletion recoverable.

**Non-Goals**

Duplication, comparison and dedicated per-tea history are excluded.

## Decisions

1. Use GET /api/v1/tastings/ with owner and active status applied before combined filters. Order by descending started_at and ID for stable pagination. Use case-insensitive name and producer matching, type ID, inclusive local date range converted to UTC bounds, stable leaf ID and exact rating. Query leaf membership with EXISTS to avoid duplicates. Include retired choices from the owner's history.

2. Link to read-only detail plus allowed metadata edits. Taste again passes only the active tea ID through the normal Start guard. Load a fresh wheel and timestamp. Hide this shortcut for archived teas. Keep the signed-out Start entry and automatic return to an existing draft.

3. Set deleted_at on trash. Provide owner-only trash listing and restore actions. Confirm a snapshot of trashed IDs before emptying, then delete only still-trashed matching rows in a transaction. Cascade through groups, picks and links. Keep tea and wheel references protected. Use fresh state checks for simultaneous restore and purge.

## Risks / Trade-offs

Date boundaries can exclude late sessions → test local midnight and offset transitions. Unscoped filter choices can leak data → derive historical options from owned sessions.

## Migration Plan

Add indexes for owner, deletion state, start time and leaf membership. Existing records default to active. Roll back UI and preserve soft-deletion filters on the API.
