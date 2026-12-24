# Design

## Context

The [collection implementation (original `tea/teas.py`)](../../../../backend/tea/features/collection) uses generic views and the [private list contract](../../../../backend/PRIVATE_API.md). The preparation change gives tasting submissions a stable `TeaSerializer` import.

## Goals / Non-Goals

**Goals**

Keep simple ORM operations in the collection feature. Make ownership and archive rules explicit at each entry point.

**Non-goals**

Keep current routes, tea references, model constraints, exposed year fields and UI behavior. Leave admin registration to final integration.

## Decisions

### 1. Separate representations and views

Work under `backend/tea/features/collection/`. Extend `serializers.py` with tea type and update representations. Retain the input and output contracts of `TypeData`, `TeaFields` and `TeaUpdate`. Keep the inline input free of the update-only archive flag.

Put type listing, tea listing and creation, and detail updates in `views.py`. Use DRF generic views for these operations. Bind the owner from the session at creation. Use the shared filter on list and detail queries. Keep explicit HTTP methods, permissions, schema annotations and the existing route module. Do not create a service that only forwards a single ORM call.

### 2. Preserve active and historical references

| Operation | Check |
| --- | --- |
| Tea types | Authenticated reads, name ordering, protected references and admin-only management |
| Collection | Default active records, exactly `archived=true` for archived records, type preloading, name and ID order |
| Detail | Owner access to both states, PATCH updates, preserved omitted fields, no direct deletion |
| Archive | Set or clear the timestamp only on an explicit archive input. Preserve the record and past results. |
| Save | Allow only active existing teas for new submissions. Keep inline validation unchanged. |

Preserve strict unknown field handling and the existing response for an invalid name, type or year. Retain the year when the client omits it. Keep owner and archive timestamps under server control. Query live tea fields for historical and public reads. Keep archival independent of observation data.

## Risks / Trade-offs

- Sharing the update representation with inline input can enable unintended writes. Test both representations separately.
- Filtering detail by active status would prevent restoration. Test an archived tea owned by the current member and another member.
- Changing ordering can skip equal names. Test cursor traversal at 100 and 101 records.

## Migration Plan

Switch `collection/urls.py` and its handlers in one unit. Move the four collection tests with their assertions. Remove the obsolete module. Merge after private list and tasting checks. Revert this unit without touching shared pagination.
